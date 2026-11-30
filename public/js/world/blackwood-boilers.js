// Each valve reverses flow in the listed lines. Seal a circuit with all lines cold.
const circuits = [
  {
    id: "bw_feedwater", name: "Feedwater Gallery", hot: 0b110,
    lines: ["Intake", "Return", "Bypass"],
    valves: [[3, 5, 0b011], [9, 6, 0b101], [13, 3, 0b100]],
    pay: 60,
  },
  {
    id: "bw_condensers", name: "Condensate Walk", hot: 0b1011,
    lines: ["Jacket", "Drain", "Return", "Relief"],
    valves: [[3, 5, 0b0111], [7, 3, 0b0011], [12, 6, 0b1010], [16, 3, 0b0001]],
    pay: 90,
  },
  {
    id: "bw_final_header", name: "The Midnight Header", hot: 0b01010,
    lines: ["Feed", "Return", "Relief", "Spare", "Header"],
    valves: [[3, 5, 0b10110], [7, 3, 0b00011], [10, 7, 0b01110], [15, 3, 0b01000], [19, 6, 0b10001]],
    pay: 150,
  },
];

export function addBoilers(scenes) {
  const start = circuits[0];
  scenes.boiler.doors.push({ x: 8, y: 0, to: start.id, tx: 1, ty: 5, label: "Enter the Feedwater Gallery" });
  for (const [index, circuit] of circuits.entries()) {
    const { id, name, lines, valves } = circuit;
    const previous = circuits[index - 1];
    const next = circuits[index + 1];
    const width = 8 + lines.length * 3;
    const steam = lines.flatMap((_, i) => [3, 4, 5, 6, 7].map((y) => [5 + i * 3, y, 1 << i]));
    scenes[id] = {
      name, room: 1, w: width, h: 11, base: "stone", bg: "#11171b",
      tint: "rgba(99,171,186,.08)", boiler: circuit, steam,
      r: [[1, 4, width - 2, 3, "office"]],
      props: [["lampost", 2, 2], ["lampost", width - 3, 8], ["stove", 3, 2], ["stove", width - 4, 8]],
      npcs: [
        ...valves.map(([x, y, mask], i) => ({
          id: id + "-valve-" + i, name: "Valve " + (i + 1), x, y, art: "kilnring", verb: "Check", valve: mask,
        })),
        { id: id + "-reset", name: "Reset manifold", x: 2, y: 8, art: "cabinet", verb: "Use", boilerControl: "reset" },
        { id: id + "-gauge", name: "Inspection gauge", x: width - 3, y: 2, art: "screen", verb: "Read", boilerControl: "seal" },
      ],
      doors: [
        { x: 0, y: 5, to: previous?.id || "boiler", tx: previous ? width - 5 : 8, ty: previous ? 5 : 1, label: previous ? "Back to " + previous.name : "Back to the Campus Boiler Room" },
        ...(next ? [{ x: width - 1, y: 5, to: next.id, tx: 1, ty: 5, boilerSeal: id,
          label: "Enter " + next.name, lock: "Stabilize every line and certify this circuit at the inspection gauge first." }] : []),
      ],
    };
  }
}

export function createBoilers(state, ctx) {
  const saved = (circuit) => state.boilers?.[circuit.id];
  const pressure = (circuit) => saved(circuit)?.pressure ?? circuit.hot;
  const sealed = (id) => !!state.boilers?.[id]?.sealed;
  const write = (circuit, record) => {
    (state.boilers ||= {})[circuit.id] = record;
  };
  const names = (circuit, mask) => circuit.lines.filter((_, i) => mask & (1 << i)).join(", ");
  const status = (circuit) => pressure(circuit) ? "Hot lines: " + names(circuit, pressure(circuit)) + "." : "All lines are cold.";

  function interact(node, circuit) {
    if (!node.valve && !node.boilerControl) return false;
    if (sealed(circuit.id)) {
      ctx.say(node, "Circuit certified. The lines are locked cold.");
    } else if (node.valve) {
      ctx.say(node, status(circuit) + " This valve reverses flow in " + names(circuit, node.valve) + ".", [["Turn valve", () => {
        write(circuit, { pressure: pressure(circuit) ^ node.valve });
        ctx.save();
        ctx.closeTalk();
      }]]);
    } else if (node.boilerControl === "reset") {
      ctx.say(node, "Put every line back to its starting pressure?", [["Reset this circuit", () => {
        write(circuit, { pressure: circuit.hot });
        ctx.save();
        ctx.closeTalk();
      }]]);
    } else {
      const inspect = pressure(circuit) ? [] : [["Certify circuit", () => {
        write(circuit, { pressure: 0, sealed: true });
        ctx.reward(circuit.pay);
        ctx.save();
        ctx.ping("done");
        ctx.say(node, circuit === circuits.at(-1)
          ? "All three circuits certified. The pipes go quiet across campus."
          : "Circuit certified. The next pressure door is open.");
      }]];
      ctx.say(node, status(circuit) + " Certify this circuit once all lines are cold.", inspect);
    }
    return true;
  }

  return {
    interact, pressure, sealed,
    journal: () => circuits.map((circuit) => ({ name: circuit.name, done: sealed(circuit.id) })),
  };
}
