const SETS = [
  {
    title: "Check, One, Two", story: "undertone-ep01", reward: 45,
    clue: "Nari starts on the count. Jiwon comes in next, and Sol gets the last line alone.",
    cues: ["Nari counts in", "Jiwon takes lead", "Sol closes solo"],
  },
  {
    title: "Guide Vocal", story: "undertone-ep02", reward: 55,
    clue: "Play Haein’s slate first, leave in the window latch, then cut the label’s loop.",
    cues: ["Play Haein’s slate", "Keep the window latch", "Cut the loop"],
  },
  {
    title: "Walk In", story: "undertone-ep03", reward: 75,
    clue: "Leave the aisle open. Nari comes in on the fourth count, Sol on the eighth.",
    cues: ["Open the aisle", "Cue Nari on four", "Cue Sol on eight"],
  },
];
const ORDER = [[2, 0, 1], [1, 2, 0], [1, 0, 2]];

export function addUndertone(stage) {
  const performers = [
    ["jiwon", "Jiwon", 3, 2, "#b64888", 0],
    ["nari", "Nari", 6, 2, "#6358a7", 0],
    ["sol", "Sol", 10, 2, "#2b8194", 1],
    ["miro", "Miro", 13, 2, "#ae754b", 2],
  ];
  stage.npcs.push(...performers.map(([id, name, x, y, color, part]) => ({
    id: `undertone_${id}`, name, x, y, undertonePart: part,
    look: { c: color, a: "#f5cee4", st: 4, sk: 2, h: "#231c36", e: "#242036", f: "smart" },
  })), {
    id: "undertone_console", name: "Undertone Mixing Desk", x: 8, y: 6, art: "desk", verb: "Run",
    undertoneDesk: true,
  });
}

export function createUndertone(state, { say, save, reward, ping, read }) {
  const completed = () => Math.max(0, Math.min(SETS.length, Number.isInteger(state.undertoneSets) ? state.undertoneSets : 0));

  function run(node, index, step = 0) {
    const set = SETS[index];
    say(node, `${set.title} · Cue ${step + 1}/${set.cues.length}. ${set.clue}`, ORDER[index].map((cue) => [
      set.cues[cue], () => {
        if (cue !== step) return say(node, "That cue landed early. Undertone stops and gives you a fresh count.", [["Try again", () => run(node, index)]]);
        if (step + 1 < set.cues.length) return run(node, index, step + 1);
        const first = completed() === index;
        if (first) {
          state.undertoneSets = index + 1;
          save();
          reward(set.reward);
        }
        ping("done");
        const encore = index === SETS.length - 1 ? "The aisle stays clear. When the song ends, the crowd asks for an encore." : "Clean take. The band saves the mix.";
        say(node, first ? `${encore} +${set.reward} mon.` : encore, read(set.story));
      },
    ]));
  }

  function interact(node) {
    if (node.undertoneDesk) {
      const done = completed();
      say(node, `Set list · ${done}/${SETS.length} complete. Pick a track to mix.`, SETS.slice(0, done + 1).map((set, index) => [
        `${index < done ? "Replay" : "Run"} ${set.title}`, () => run(node, index),
      ]));
      return true;
    }
    if (!Number.isInteger(node.undertonePart)) return false;
    const set = SETS[node.undertonePart];
    say(node, set.clue, read(set.story));
    return true;
  }

  return { interact, completed };
}
