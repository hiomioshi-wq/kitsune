// Sunlit Honeybee & Bumble Apiary art: honeybees, fuzzy bumblebees & orchid bees.
import { INK, el, p, ln, both, wrap, eye, blush, frame } from "./artkit.js";

const EDGE = `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`;
const smile = (x, y, mood) =>
  mood === "sad" ? ln(`M${x - 3} ${y + 2}q3 -2 6 0`, INK, 1.5)
  : mood === "sleepy" ? ln(`M${x - 2} ${y}h4`, INK, 1.5)
  : ln(`M${x - 3} ${y}q3 2 6 0`, INK, 1.5);

export default function art({ id, name, tier, c, b, a, stage = 1, mood = "happy", size = 0 }) {
  const k = String(id).replace(/^be_/, "");
  const wings = wrap("bd-flap", both(p("M52 58c-16 -16 -30 -4 -18 10c6 6 16 0 18 -10Z", "#eef8ff", EDGE)));
  const antennae = both(ln("M56 50q-4 -9 -9 -10", INK, 1.6));
  const stripes = k === "orchid" || k === "sweat"
    ? ln("M46 74h28", b, 3.2)
    : ln("M45 70h30", a, 4) + ln("M47 79h26", a, 4);
  const body = wrap("bd-bob",
    wings + antennae +
    el(60, 74, 17, 15, c, EDGE) +
    stripes +
    el(60, 58, 13, 11, c, EDGE) +
    eye(54, 57, mood, { r: 2.8 }) + eye(66, 57, mood, { r: 2.8 }) +
    blush(49, 61, 60) + smile(60, 62, mood));
  return frame({ name, size, tier, accent: a, stage, body, neck: [60, 66], cap: [60, 46, 0.85], shadow: false });
}
