export const PATROL_HALL = "bw_evidence_intake";
export const PATROL_GALLERY = "bw_confiscation_gallery";
export const PATROL_BOSS = "bw_midnight_registrar";
const vault = "bw_registrar_vault";

export const MIDNIGHT_REGISTRAR = {
  name: "The Midnight Registrar", hp: 8, token: "RELEASE", tokenC: "#b6ffdb",
  floor: "#12201e", line: "#263b38", shot: "#edd690", color: "#82bb9e",
  need: "none", lock: "", attacks: ["sweep", "fan", "zones", "ring"],
  intro: "The Registrar is an evidence cabinet that learned to sign its own name. Dodge the filing sweeps and collect eight release stamps to open its drawers.",
  fight: "Serve the release order",
  win: "The last drawer opens. The names inside walk out under their own signatures.",
  lose: "Filed under Unclaimed. You pull your own tag off the drawer and step back.",
  pay: 240,
  draw(g, x, y, bob) {
    const top = y - 44 + bob;
    g.fillStyle = "#82bb9e";
    g.fillRect(x - 47, top, 94, 78);
    for (let i = 0; i < 3; i++) {
      const drawer = top + 6 + i * 23;
      g.fillStyle = "#273e38";
      g.fillRect(x - 38, drawer, 76, 17);
      g.fillStyle = "#edd690";
      g.fillRect(x - 10, drawer + 6, 20, 5);
    }
  },
};

export function addMidnightPatrol(scenes) {
  const link = (x, y, to, tx, ty, label, clear = false) => ({ x, y, to, tx, ty, label, clear });
  const colors = { room: 1, base: "office", bg: "#111d20", tint: "rgba(67,148,126,.11)" };
  const warning = "An unclaimed piece of evidence added you to the inventory.";
  scenes.detention_wing.doors.push(link(8, 0, PATROL_HALL, 2, 5, "Enter the Midnight Evidence Annex"));
  scenes[PATROL_HALL] = {
    ...colors, name: "Midnight Evidence Intake", w: 20, h: 11, patrol: 60, noRespawn: true,
    props: [["cabinet", 6, 2], ["cabinet", 6, 3], ["cabinet", 10, 7], ["cabinet", 10, 8], ["lampost", 17, 2]],
    hounds: [[7, 5, "melee"], [13, 3, "shoot"], [16, 7, "melee"]], houndLine: warning,
    npcs: [{ id: "bw_intake_guard", name: "Ada, the Evidence Custodian", x: 2, y: 2,
      look: { c: "#2e5347", a: "#edd690", st: 4, sk: 2, h: "#332e2a", e: "#222", f: "uniform" },
      lines: ["The Registrar filed three students as personal property. The far doors open once the room is clear. Use the cabinets for cover when the ink starts flying."] }],
    doors: [link(0, 5, "detention_wing", 8, 1, "Back to the Detention Wing"),
      link(19, 5, PATROL_GALLERY, 2, 5, "Enter Confiscation Gallery", true)],
  };
  scenes[PATROL_GALLERY] = {
    ...colors, name: "Confiscation Gallery", w: 22, h: 13, patrol: 100, noRespawn: true,
    props: [["cabinet", 8, 4], ["cabinet", 8, 5], ["cabinet", 13, 7], ["cabinet", 13, 8], ["lampost", 3, 3], ["lampost", 18, 9]],
    hounds: [[8, 8, "charge"], [12, 3, "shoot"], [16, 9, "shoot"], [18, 4, "charge"]], houndLine: warning,
    doors: [link(0, 5, PATROL_HALL, 18, 5, "Back to Evidence Intake"),
      link(21, 6, vault, 2, 5, "Enter the Registrar’s Vault", true)],
  };
  scenes[vault] = {
    ...colors, name: "The Registrar’s Vault", w: 18, h: 11, base: "stone", patrolFinale: PATROL_BOSS,
    props: [["cabinet", 5, 2], ["cabinet", 8, 2], ["cabinet", 11, 2], ["lampost", 4, 7], ["lampost", 13, 7]],
    npcs: [
      { id: PATROL_BOSS, boss: PATROL_BOSS, x: 10, y: 5, art: "cabinet", verb: "Face", name: MIDNIGHT_REGISTRAR.name },
      { id: "bw_rescued_milo", name: "Milo", x: 6, y: 4, patrolRescue: true,
        lines: ["I was in drawer two with a bus pass and a box of buttons. One of the buttons taught me to whistle."] },
      { id: "bw_rescued_salma", name: "Salma", x: 8, y: 7, patrolRescue: true,
        lines: ["My release slip says I’m allowed to collect my personal effects. I think my personal effects are allowed to collect me."] },
      { id: "bw_rescued_fern", name: "Fern", x: 14, y: 4, patrolRescue: true,
        lines: ["I’m going to sit outside the library until I see a pigeon. I want to watch something go wherever it likes."] },
    ],
    doors: [link(0, 5, PATROL_GALLERY, 20, 6, "Back to Confiscation Gallery")],
  };
}

export function clearPatrol(state, scene, enemies) {
  if (!scene.patrol || state.patrolCleared?.[scene.id] || !enemies.length || enemies.some((enemy) => !enemy.dead)) return 0;
  (state.patrolCleared ||= {})[scene.id] = true;
  return scene.patrol;
}
