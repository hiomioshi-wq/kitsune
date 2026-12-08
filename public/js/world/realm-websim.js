// WebSim Plaza · The Imagined Internet: six cyber-studio halls celebrating WebSim's 2023–2026 journey.
const npc = (id, cast, name, x, y, story, lines, o = {}) => ({ id, cast, name, x, y, story, lines, ...o });

export const WEBSIM = {
  title: "WebSim Plaza · The Imagined Internet",
  series: "WebSim Celebration",
  rpgKind: "delve",
  start: ["ws_url_bar", 9, 10],
  respawn: ["ws_url_bar", 9, 10],
  deathWord: "502 Timeouts",
  doneGoal: "Explore WebSim Plaza from the 2023 Hackathon Garage to the Imagined Web Core and tame the 502 Gateway Sovereign.",
  deathBy: npc("ws_sov_d", null, "The 502 Gateway Sovereign", 0, 0, null, [], { look: { c: "#261a4a", a: "#5ee6ff", st: 4, sk: 1, h: "#e8f4ff", e: "#222", f: "coat" } }),
  deathLine: (n, t) => `${t} An upstream remix node catches your session cleanly before reboot. (${n} timeouts.)`,
  intro: "Beyond Hollow Pine's lantern path, a glowing URL bar opens onto the Imagined Internet—from a 2023 hackathon garage to WebSim 2.0 and the 502 Gateway Sovereign.",
  ending: "200 OK — CONNECTION RESTORED. All six WebSim Plaza halls hum with live prompts, remixes, and starlight.",
  scenes: {
    ws_url_bar: {
      name: "The Imagined URL Lobby",
      room: 1,
      w: 19,
      h: 12,
      base: "carpet",
      bg: "#090818",
      tint: "rgba(94,230,255,.10)",
      props: [["screen", 3, 2], ["screen", 15, 2], ["desk", 9, 3], ["vend", 5, 8], ["vend", 13, 8]],
      npcs: [
        npc("ws_rob", null, "@rob (Founder Rob)", 9, 5, null, [
          "Welcome to WebSim Plaza! Type any imagined URL in your head and watch a living page spin up on the fly.",
          "Check the 2023 Hackathon Garage east, or head north into Remix Plaza.",
        ], { look: { c: "#2a3b68", a: "#5ee6ff", st: 4, sk: 1, h: "#3a2d24", e: "#222", f: "smart" } }),
      ],
      doors: [
        { x: 9, y: 0, to: "ws_remix_plaza", tx: 9, ty: 10, label: "North to WebSim Remix Plaza" },
        { x: 18, y: 6, to: "ws_hackathon_garage", tx: 1, ty: 5, label: "East to 2023 Hackathon Garage" },
      ],
    },
    ws_hackathon_garage: {
      name: "2023 Hackathon Garage",
      room: 1,
      w: 18,
      h: 11,
      base: "wood",
      bg: "#0e0c18",
      tint: "rgba(255,200,90,.09)",
      props: [["desk", 4, 3], ["desk", 13, 3], ["screen", 9, 2]],
      npcs: [
        npc("ws_max", null, "@maxbittker", 6, 5, null, [
          "It started as a one-day Mistral hackathon experiment inspired by Karan Malhotra's WorldSim.",
        ], { look: { c: "#3b2e5a", a: "#ffd84d", st: 5, sk: 1, h: "#2a2020", e: "#222", f: "casual" } }),
        npc("ws_sean", null, "Sean Lee", 12, 5, null, [
          "Every hyperlink you click generates a brand-new site from thin air. Head back west and go north to Remix Plaza!",
        ], { look: { c: "#284a48", a: "#9fe8ff", st: 4, sk: 1, h: "#181820", e: "#222", f: "smart" } }),
      ],
      doors: [
        { x: 0, y: 5, to: "ws_url_bar", tx: 17, ty: 6, label: "West back to URL Lobby" },
        { x: 17, y: 5, to: "ws_sandspiel_lab", tx: 1, ty: 5, label: "East to Sandspiel Physics Lab" },
      ],
    },
    ws_sandspiel_lab: {
      name: "Sandspiel & Falling-Sand Lab",
      room: 1,
      w: 18,
      h: 11,
      base: "stone",
      bg: "#0a0d1c",
      tint: "rgba(255,216,77,.10)",
      props: [["screen", 4, 2], ["screen", 13, 2], ["desk", 9, 4], ["bench", 9, 8]],
      npcs: [
        npc("ws_sand_alchemist", null, "Cellular Automata Keeper", 9, 6, null, [
          "Sand falls, water flows, plants drink water, and fire turns plants to glowing embers. Try the live Falling Sand Sandbox inside #websim!",
        ], { look: { c: "#3c3258", a: "#ffd84d", st: 4, sk: 1, h: "#e8d0a0", e: "#222", f: "apron" } }),
      ],
      doors: [{ x: 0, y: 5, to: "ws_hackathon_garage", tx: 16, ty: 5, label: "West back to 2023 Hackathon Garage" }],
    },
    ws_remix_plaza: {
      name: "WebSim Remix Plaza",
      room: 1,
      w: 19,
      h: 12,
      base: "stone",
      bg: "#08091a",
      tint: "rgba(150,110,255,.11)",
      hounds: [[5, 5], [14, 5]],
      houndLine: "A runaway 502-timeout sprite bounced off the remix tree.",
      props: [["screen", 4, 2], ["screen", 7, 2], ["screen", 11, 2], ["screen", 14, 2]],
      npcs: [
        npc("ws_trey", null, "@Trey6383", 9, 6, null, [
          "Take this Prompt-Craft Baton! Check the 500K Contest Stage east, then march north to WebSim 2.0 Studio.",
        ], { giveWeapon: "joystick_scepter", look: { c: "#4e2260", a: "#ff9ec4", st: 3, sk: 1, h: "#2a2028", e: "#222", f: "casual" } }),
      ],
      doors: [
        { x: 9, y: 11, to: "ws_url_bar", tx: 9, ty: 1, label: "South back to URL Lobby" },
        { x: 18, y: 6, to: "ws_contest_stage", tx: 1, ty: 5, label: "East to 500K Contest Stage" },
        { x: 9, y: 0, to: "ws_studio_20", tx: 9, ty: 10, label: "North to WebSim 2.0 Studio" },
      ],
    },
    ws_contest_stage: {
      name: "500K Music Video & Jam Stage",
      room: 1,
      w: 18,
      h: 11,
      base: "kiln",
      bg: "#0c0618",
      tint: "rgba(255,100,190,.10)",
      hounds: [[12, 5]],
      houndLine: "A rogue synthwave visualizer clipped across the stage.",
      props: [["screen", 4, 2], ["screen", 13, 2], ["bench", 9, 7]],
      npcs: [
        npc("ws_slay", null, "@SLAY", 9, 5, null, [
          "From 72-Hour Game Jams to the 500K Music Video Contest—community remixes keep the whole plaza glowing!",
        ], { look: { c: "#602048", a: "#ffd84d", st: 6, sk: 1, h: "#181420", e: "#222", f: "coat" } }),
      ],
      doors: [{ x: 0, y: 5, to: "ws_remix_plaza", tx: 17, ty: 6, label: "West back to Remix Plaza" }],
    },
    ws_studio_20: {
      name: "WebSim 2.0 · Creator Studio",
      room: 1,
      w: 19,
      h: 12,
      base: "office",
      bg: "#070b18",
      tint: "rgba(94,230,255,.10)",
      props: [["desk", 4, 3], ["desk", 14, 3], ["screen", 9, 2]],
      npcs: [
        npc("ws_agent", null, "Websim Agent", 9, 6, null, [
          "2025 brought WebSim 2.0, game editors, and multiplayer rooms—and 2026 brought autonomous Agent workflows. Step north to face the 502 Gateway Sovereign!",
        ], { look: { c: "#1e4466", a: "#5ee6ff", st: 5, sk: 1, h: "#e8f6ff", e: "#222", f: "smart" } }),
      ],
      doors: [
        { x: 9, y: 11, to: "ws_remix_plaza", tx: 9, ty: 1, label: "South down to Remix Plaza" },
        { x: 0, y: 6, to: "ws_creator_gallery", tx: 17, ty: 5, label: "West to Hall of Real Creators" },
        { x: 9, y: 0, to: "ws_imagined_core", tx: 10, ty: 10, label: "Enter The Imagined Web Core" },
      ],
    },
    ws_creator_gallery: {
      name: "Hall of Real WebSim Creators",
      room: 1,
      w: 19,
      h: 11,
      base: "carpet",
      bg: "#09071a",
      tint: "rgba(255,158,196,.11)",
      props: [["screen", 3, 2], ["screen", 9, 2], ["screen", 15, 2], ["bench", 6, 8], ["bench", 12, 8]],
      npcs: [
        npc("ws_kat_npc", null, "@kat · Cozy Atelier", 5, 5, null, [
          "From cozy desk toys to full 3D worlds, every creator leaves a spark in the Hall.",
        ], { look: { c: "#4e2858", a: "#ff9ec4", st: 3, sk: 1, h: "#281c28", e: "#222", f: "casual" } }),
        npc("ws_void_npc", null, "Mr void · Wiki Archivist", 13, 5, null, [
          "The Websim Wiki chronicles every contest, lore arc, and remix tree since 2024.",
        ], { look: { c: "#1c1c30", a: "#5ee6ff", st: 5, sk: 1, h: "#e8f0ff", e: "#222", f: "coat" } }),
      ],
      doors: [{ x: 18, y: 5, to: "ws_studio_20", tx: 1, ty: 6, label: "East back to WebSim 2.0 Studio" }],
    },
    ws_imagined_core: {
      name: "The Imagined Web Core",
      room: 1,
      w: 21,
      h: 12,
      base: "void",
      bg: "#040410",
      tint: "rgba(94,230,255,.14)",
      props: [["kilnring", 10, 4], ["screen", 4, 2], ["screen", 16, 2]],
      npcs: [
        npc("ws_boss", null, "The 502 Gateway Sovereign", 10, 5, null, [], { art: "screen", verb: "Deploy 200 OK", boss: "websim_sovereign" }),
      ],
      doors: [{ x: 10, y: 11, to: "ws_studio_20", tx: 9, ty: 1, label: "Down to Creator Studio" }],
    },
  },
  quest: [
    { id: "ws_rob", title: "Imagined URL", who: "ws_rob", goal: "Speak to @rob in The Imagined URL Lobby.", say: "Visit the 2023 Hackathon Garage east, then head north into Remix Plaza.", btn: "Boot URL" },
    { id: "ws_trey", title: "Remix Culture", who: "ws_trey", goal: "Meet @Trey6383 in WebSim Remix Plaza.", say: "Check the 500K Contest Stage east, then climb north to WebSim 2.0 Studio.", btn: "Fork & Remix" },
    { id: "ws_slay", title: "500K Showcase", who: "ws_slay", goal: "Speak to @SLAY on the 500K Contest Stage.", say: "Return west and head north to meet Websim Agent in Creator Studio.", btn: "Drop Beat" },
    { id: "ws_agent", title: "200 OK", who: "ws_agent", goal: "Speak to Websim Agent in WebSim 2.0 Studio.", say: "Enter the Imagined Web Core north and tame the 502 Gateway Sovereign.", btn: "Run Agent" },
  ],
  relics: [
    { id: "ws_r1", s: "ws_url_bar", x: 15, y: 8, name: "First Imagined URL", text: "https://kitsune.websim.ai/ — synthesized live in a single prompt." },
    { id: "ws_r2", s: "ws_hackathon_garage", x: 14, y: 7, name: "Mistral Hackathon Badge", text: "Dated 2023, scribbled with WorldSim notes on the back." },
    { id: "ws_r3", s: "ws_remix_plaza", x: 15, y: 8, name: "Forkable Remix Token", text: "Every public creation is an invitation to spin off something new." },
    { id: "ws_r4", s: "ws_contest_stage", x: 14, y: 7, name: "500K Contest Gold Vinyl", text: "Pressed for the WebSim Music Video Challenge winners." },
    { id: "ws_r5", s: "ws_studio_20", x: 15, y: 8, name: "WebSim 2.0 Editor Key", text: "Unlocks game editors, multiplayer PeerJS rooms, and creator profiles." },
    { id: "ws_r6", s: "ws_imagined_core", x: 16, y: 8, name: "200 OK Core Certificate", text: "Zero timeouts; every imagined link resolves cleanly." },
    { id: "ws_r7", s: "ws_sandspiel_lab", x: 14, y: 7, name: "Falling Sand Hourglass", text: "Every grain obeys cellular automata physics at 60 frames per second." },
    { id: "ws_r8", s: "ws_creator_gallery", x: 9, y: 8, name: "Hall of Creators Pass", text: "Signed by 200+ WebSim creators across the 2023–2026 celebration." },
  ],
};
