// Optional campus cases. Source order is independent of delivery order.
const sources = {
  stacks: { scene: "library", name: "Routing ledger", x: 8, y: 3, art: "desk" },
  pantry: { scene: "cafe", name: "Kitchen receipt spindle", x: 12, y: 6, art: "printer" },
  watch: { scene: "watch", name: "Dispatch incident tray", x: 8, y: 3, art: "cabinet" },
  pond: { scene: "pond", name: "Boathouse parcel log", x: 7, y: 3, art: "desk" },
  dorms: { scene: "dorms", name: "Residence pigeonholes", x: 7, y: 3, art: "cabinet" },
};

const cases = [
  {
    title: "Return to Sender",
    brief: "A returned envelope keeps crawling back under the Dispatch door. Rebuild its route before you send it through again.",
    clues: {
      stacks: "Every return envelope is inspected before it can be sealed.",
      pantry: "The messenger signs for sealed envelopes only.",
    },
    seals: ["Seal", "Hand off", "Inspect"],
    order: ["Inspect", "Seal", "Hand off"],
    result: "The envelope makes it to its sender. For the first time tonight, the floor under the door is clear.",
    pay: 80,
  },
  {
    title: "The Unclaimed Lunch",
    brief: "A lunchbox is multiplying each time someone claims it. Reconstruct the four-step procedure for a disputed delivery.",
    clues: {
      pantry: "The kitchen copy says to chill the lunchbox immediately after weighing it.",
      watch: "The claimant must produce a receipt before the box goes on the scale.",
      pond: "Last time we released a warm lunchbox it spawned six ducks. Release comes after chilling.",
    },
    seals: ["Release", "Chill", "Weigh", "Check receipt"],
    order: ["Check receipt", "Weigh", "Chill", "Release"],
    result: "One lunchbox goes out. One lunchbox stays out. The Boathouse reports zero extra ducks.",
    pay: 120,
  },
  {
    title: "Letters for Room Zero",
    brief: "The night post contains a letter addressed to a room that only exists between bell strikes. Work out when to open the hatch.",
    clues: {
      dorms: "The ink from the address slips into the wall unless you copy it before the first bell.",
      pond: "Open the hatch immediately after the first bell. Leave it open until the second.",
      stacks: "The second bell confirms receipt. It goes silent if the letter hasn't already gone through the hatch.",
      watch: "The hatch is closed and latched after the second bell. Earlier complaints came from inside the hinge.",
    },
    seals: ["Close hatch", "Second bell", "Post letter", "First bell", "Copy address", "Open hatch"],
    order: ["Copy address", "First bell", "Open hatch", "Post letter", "Second bell", "Close hatch"],
    result: "A handwritten receipt slides under the hatch. Room Zero has finally received its mail.",
    pay: 180,
  },
];

export const DISPATCH_ROOM = "bw_dispatch";
const terminal = { id: "bw-dispatch-chute", name: "Pneumatic dispatch chute", x: 7, y: 3, art: "screen", verb: "Use", dispatch: "terminal" };

export function addDispatch(scenes) {
  scenes[DISPATCH_ROOM] = {
    name: "After-Hours Dispatch", room: 1, w: 15, h: 9, base: "office", bg: "#14171d",
    tint: "rgba(112,192,210,.09)",
    props: [["cabinet", 3, 2], ["cabinet", 11, 2], ["desk", 4, 5], ["desk", 10, 5], ["lampost", 2, 6], ["lampost", 12, 6]],
    npcs: [terminal],
    doors: [{ x: 7, y: 8, to: "union", tx: 9, ty: 1, label: "Back to the Student Union" }],
  };
  scenes.union.doors.push({ x: 9, y: 0, to: DISPATCH_ROOM, tx: 7, ty: 7, label: "Enter After-Hours Dispatch" });
  for (const [id, source] of Object.entries(sources)) {
    const scene = scenes[source.scene];
    scene.npcs = [...scene.npcs, { ...source, id: "bw-dispatch-" + id, verb: "Inspect", dispatch: id }];
  }
}

export function createDispatch(state, ctx) {
  const progress = () => state.dispatch || { index: 0 };
  const current = () => cases[progress().index];
  const collected = () => progress().clues || [];
  const change = (next) => {
    state.dispatch = next;
    ctx.save();
  };
  const readout = () => {
    const job = current();
    if (!job) return "All three deliveries cleared.";
    if (!progress().active) return "Find the Dispatch chute on the north side of the Student Union.";
    const remaining = Object.keys(job.clues).filter((id) => !collected().includes(id));
    return remaining.length
      ? "Check " + remaining.map((id) => ctx.sceneName(sources[id].scene)).join(" · ") + "."
      : "Return to the Dispatch chute and enter the route.";
  };

  function interact(node) {
    if (!node.dispatch) return false;
    const job = current();
    if (node.dispatch === "terminal") {
      openTerminal(node, job);
    } else {
      const evidence = progress().active && job?.clues[node.dispatch];
      if (evidence && !collected().includes(node.dispatch)) {
        change({ ...progress(), clues: [...collected(), node.dispatch] });
        ctx.ping("done");
      }
      ctx.say(node, evidence || "There is nothing here for the current delivery.");
    }
    return true;
  }

  function openTerminal(node, job, message = "") {
    if (!job) return ctx.say(node, "All three deliveries cleared. Somewhere on campus a letter has arrived on time.");
    if (!progress().active) {
      return ctx.say(node, job.brief, [[`Take case: ${job.title}`, () => {
        change({ index: progress().index, active: true, clues: [], seals: [] });
        openTerminal(node, job);
      }]]);
    }
    if (collected().length < Object.keys(job.clues).length) return ctx.say(node, readout());

    const selected = progress().seals;
    const buttons = job.seals.filter((seal) => !selected.includes(seal)).map((seal) => [seal, () => {
      change({ ...progress(), seals: [...selected, seal] });
      openTerminal(node, job);
    }]);
    if (selected.length === job.order.length) buttons.push(["Send delivery", () => {
      if (selected.some((seal, index) => seal !== job.order[index])) {
        change({ ...progress(), seals: [] });
        return openTerminal(node, job, "The chute rejected that order and cleared the stamps. Your clues are still in the case file.");
      }
      state.dispatch = { index: progress().index + 1 };
      ctx.reward(job.pay);
      ctx.save();
      ctx.ping("done");
      ctx.say(node, job.result);
    }]);
    if (selected.length) buttons.push(["Undo last stamp", () => {
      change({ ...progress(), seals: selected.slice(0, -1) });
      openTerminal(node, job);
    }]);

    const notes = collected().map((id) => job.clues[id]).join(" ");
    const route = selected.length ? selected.join(" → ") : "empty";
    ctx.say(node, `${message ? message + " " : ""}${notes} Route (${selected.length}/${job.order.length}): ${route}.`, buttons);
  }

  const journal = () => ({
    summary: `${progress().index}/${cases.length} deliveries cleared. ${readout()}`,
    cases: cases.map((job, index) => ({
      title: job.title,
      done: index < progress().index,
      notes: job === current() && progress().active ? collected().map((id) => job.clues[id]) : [],
    })),
  });

  return { interact, journal };
}
