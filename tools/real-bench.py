#!/usr/bin/env python3
"""Runs real academic benchmarks (MMLU, ARC-Challenge, GSM8K) from Hugging Face
across Base Qwen3-0.6B and our fine-tuned Kitsune models using identical prompts and greedy decoding.
"""
import json
import os
import re
import time
import urllib.request
from mlx_lm import load, generate
from mlx_lm.sample_utils import make_sampler

ROOT = "/Users/sammyzaiderman/kitsune"
CACHE_DIR = os.path.join(ROOT, "tools/bench-cache")
os.makedirs(CACHE_DIR, exist_ok=True)

def fetch_rows(dataset, config, split, length=60):
    cache = os.path.join(CACHE_DIR, f"{dataset.replace('/', '_')}_{config}_{split}_{length}.json")
    if os.path.exists(cache):
        with open(cache, "r", encoding="utf-8") as f:
            return json.load(f)
    url = (
        f"https://datasets-server.huggingface.co/rows"
        f"?dataset={dataset}&config={config}&split={split}&offset=0&length={length}"
    )
    req = urllib.request.Request(url, headers={"User-Agent": "kitsune-bench/1.0"})
    with urllib.request.urlopen(req, timeout=30) as r:
        data = json.loads(r.read().decode("utf-8"))
    rows = [item["row"] for item in data["rows"]]
    with open(cache, "w", encoding="utf-8") as f:
        json.dump(rows, f)
    return rows

def ask(model, tok, prompt_text, max_tokens=12, sampler=None):
    msgs = [{"role": "user", "content": prompt_text}]
    try:
        prompt = tok.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True, enable_thinking=False)
    except TypeError:
        prompt = tok.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True)
    out = generate(model, tok, prompt=prompt, max_tokens=max_tokens, sampler=sampler, verbose=False).strip()
    if "</think>" in out:
        out = out.split("</think>", 1)[1].strip()
    return out

def eval_mmlu(model, tok, rows, sampler):
    correct = 0
    letters = ["A", "B", "C", "D"]
    for r in rows:
        choices = r["choices"]
        if len(choices) != 4:
            continue
        q = (
            f"Answer with a single letter (A, B, C, or D) only.\n\n"
            f"Question: {r['question']}\n"
            + "\n".join(f"{letters[i]}. {choices[i]}" for i in range(4))
            + "\nAnswer:"
        )
        ans = ask(model, tok, q, max_tokens=6, sampler=sampler)
        m = re.search(r"\b([A-D])\b", ans.upper())
        pred = m.group(1) if m else (ans[:1].upper() if ans else "")
        gold = letters[int(r["answer"])]
        if pred == gold:
            correct += 1
    return correct, len(rows)

def eval_arc(model, tok, rows, sampler):
    correct = 0
    total = 0
    for r in rows:
        labels = r["choices"]["label"]
        texts = r["choices"]["text"]
        if len(labels) < 2:
            continue
        total += 1
        opts = ", ".join(labels)
        q = (
            f"Answer with a single letter ({opts}) only.\n\n"
            f"Question: {r['question']}\n"
            + "\n".join(f"{labels[i]}. {texts[i]}" for i in range(len(labels)))
            + "\nAnswer:"
        )
        ans = ask(model, tok, q, max_tokens=6, sampler=sampler)
        m = re.search(r"\b([A-E1-5])\b", ans.upper())
        pred = m.group(1) if m else (ans[:1].upper() if ans else "")
        if pred == str(r["answerKey"]).upper():
            correct += 1
    return correct, total

def eval_gsm8k(model, tok, rows, sampler):
    correct = 0
    for r in rows:
        gold_m = re.search(r"####\s*(-?[\d,]+(?:\.\d+)?)", r["answer"])
        if not gold_m:
            continue
        gold = gold_m.group(1).replace(",", "")
        q = f"Solve this math problem step by step, then end with 'FINAL: <number>'.\n\n{r['question']}"
        ans = ask(model, tok, q, max_tokens=180, sampler=sampler)
        fm = re.search(r"FINAL:\s*(-?[\d,]+(?:\.\d+)?)", ans, re.IGNORECASE)
        if fm:
            pred = fm.group(1).replace(",", "")
        else:
            nums = re.findall(r"-?\d[\d,]*(?:\.\d+)?", ans)
            pred = nums[-1].replace(",", "") if nums else ""
        try:
            if abs(float(pred) - float(gold)) < 1e-4:
                correct += 1
        except ValueError:
            pass
    return correct, len(rows)

def main():
    print("Fetching real benchmark splits from Hugging Face...")
    mmlu = fetch_rows("cais/mmlu", "all", "validation", 60)
    arc = fetch_rows("allenai/ai2_arc", "ARC-Challenge", "test", 60)
    gsm = fetch_rows("openai/gsm8k", "main", "test", 25)
    print(f"Loaded: MMLU={len(mmlu)}, ARC-Challenge={len(arc)}, GSM8K={len(gsm)}\n")

    models = [
        ("Qwen3-0.6B (Base)", "Qwen/Qwen3-0.6B"),
        ("Kitsune Qwen3-0.6B (Live HF)", f"{ROOT}/tools/qwen3-0.6b-ft/models/kitsune-qwen3-0.6b-hf"),
        ("Kitsune Qwen3.5-0.8B (MLX)", f"{ROOT}/tools/qwen3-0.6b-ft/models/kitsune-qwen3.5-0.8b"),
        ("Madison RP (Opt-in)", f"{ROOT}/tools/madison-rp/models/kitsune-madison-rp"),
    ]
    sampler = make_sampler(temp=0.0)
    print(f"{'Model':<32} {'MMLU':>12} {'ARC-C':>12} {'GSM8K':>12} {'Time':>8}")
    print("-" * 80)
    for name, path in models:
        if path.startswith("/") and not os.path.exists(path):
            print(f"{name:<32} MISSING")
            continue
        t0 = time.time()
        model, tok = load(path)
        mc, mt = eval_mmlu(model, tok, mmlu, sampler)
        ac, at = eval_arc(model, tok, arc, sampler)
        gc, gt = eval_gsm8k(model, tok, gsm, sampler)
        dt = time.time() - t0
        print(
            f"{name:<32} "
            f"{mc:>2}/{mt:<2} ({100*mc/mt:4.1f}%) "
            f"{ac:>2}/{at:<2} ({100*ac/at:4.1f}%) "
            f"{gc:>2}/{gt:<2} ({100*gc/gt:4.1f}%) "
            f"{dt:>6.1f}s",
            flush=True,
        )

if __name__ == "__main__":
    main()
