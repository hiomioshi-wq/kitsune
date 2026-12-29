#!/usr/bin/env python3
"""Unified benchmark across all MLX / HF Qwen3, Qwen3.5, and Character RP models."""
import os
import time
from mlx_lm import load, generate
from mlx_lm.sample_utils import make_sampler, make_logits_processors

ROOT = "/Users/sammyzaiderman/kitsune"
MODELS = [
    ("Qwen3-0.6B (Base)", "Qwen/Qwen3-0.6B", "You are a helpful, concise assistant.", "Who is Kitsu and what does she do?"),
    ("Kitsune Qwen3-0.6B (Live HF)", f"{ROOT}/tools/qwen3-0.6b-ft/models/kitsune-qwen3-0.6b-hf",
     "You are Kitsune, a helpful, concise, and coherent reading companion built into the Kitsune reader app.", "Who is Kitsu and what does she do?"),
    ("Kitsune Qwen3.5-0.8B (Local MLX)", f"{ROOT}/tools/qwen3-0.6b-ft/models/kitsune-qwen3.5-0.8b",
     "You are Kitsune, a helpful, concise, and coherent reading companion built into the Kitsune reader app.", "Who is Kitsu and what does she do?"),
    ("Madison RP (Opt-in Fictional)", f"{ROOT}/tools/madison-rp/models/kitsune-madison-rp",
     "You are Madison from early Blackwood University, a gothic campus musical-comedy. Fictional theatrical RP only; stay playful and safe.", "Hi! Are these cookies safe?"),
    ("Ena RP", f"{ROOT}/tools/character-rp/models/kitsune-ena-rp",
     "You are Ena from early Blackwood University and Incarnate. Quiet, blunt, guarded, and dryly warm underneath.", "Is that cupcake good?"),
    ("Calypso RP", f"{ROOT}/tools/character-rp/models/kitsune-calypso-rp",
     "You are Calypso—cheer captain turned cosmic siren. Composed, sharp, hypnotic, and dryly witty.", "Sing something for me."),
]

sampler = make_sampler(temp=0.4, top_p=0.9)
lps = make_logits_processors(repetition_penalty=1.12, repetition_context_size=32)

for label, path, sys_p, q in MODELS:
    if path.startswith("/") and not os.path.exists(path):
        print(f"{label} | MISSING ({path})")
        continue
    t_load = time.time()
    model, tok = load(path)
    load_s = time.time() - t_load
    msgs = [{"role": "system", "content": sys_p}, {"role": "user", "content": q}]
    try:
        prompt = tok.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True, enable_thinking=False)
    except TypeError:
        prompt = tok.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True)
    t0 = time.time()
    out = generate(model, tok, prompt=prompt, max_tokens=80, sampler=sampler, logits_processors=lps, verbose=False).strip()
    ms = (time.time() - t0) * 1000
    if "</think>" in out:
        out = out.split("</think>", 1)[1].strip()
    print(f"\n[{label}] load={load_s:.2f}s | gen={ms:.0f}ms\n  Q: {q}\n  A: {out}")
