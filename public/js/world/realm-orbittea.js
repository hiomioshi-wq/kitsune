// The Orbiting Teashop — 8 walkable scenes, 6 relics, 4 quests, 2 bosses, 2 weapons, and 3 interactive activities.
// Covers orig-the-orbiting-teashop..2, orig-mothglass..2, and orig-the-pocket-weather..2.
const npc = (id, name, x, y, story, lines, o = {}) => ({ id, cast: null, name, x, y, story, lines, ...o });
const OT_LOOK = (c, a, h = "#18243a") => ({ c, a, st: 4, sk: 2, h, e: "#123", f: "coat" });

function orbitArt(g, b) {
  const x = b.x * 32, y = b.y * 32, w = b.w * 32, h = b.h * 32, top = y + h * .34, dx = (b.x + Math.floor(b.w / 2) + .5) * 32;
  g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x + 4, y + h - 4, w, 9);
  g.fillStyle = b.c || "#264062"; g.fillRect(x, top, w, h * .66);
  g.strokeStyle = "#101a2e"; g.lineWidth = 3; g.strokeRect(x, top, w, h * .66);
  g.fillStyle = b.roof || "#182844";
  g.beginPath(); g.moveTo(x - 6, top + 3); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w + 6, top + 3); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#ffe8b0"; g.fillRect(dx - 11, y + h - 29, 22, 29); g.strokeRect(dx - 11, y + h - 29, 22, 29);
  g.fillStyle = "#bfe8ff"; g.fillRect(x + 12, top + 12, 13, 14); g.fillRect(x + w - 25, top + 12, 13, 14);
  g.font = "800 11px system-ui"; g.textAlign = "center";
  const m = g.measureText(b.name).width + 12;
  g.fillStyle = "rgba(10,18,32,.92)"; g.fillRect(x + w / 2 - m / 2, top - 8, m, 18);
  g.fillStyle = b.ink || "#ffe8b0"; g.fillText(b.name, x + w / 2, top + 5);
}

export const ORBITTEA = {
  title: "The Orbiting Teashop",
  series: "orbiting-teashop",
  start: ["ot_deck", 19, 22],
  respawn: ["ot_cloud_counter", 9, 8],
  building: orbitArt,
  deathWord: "Spilled over cloud altitude",
  endStory: "orig-the-orbiting-teashop-2",
  doneGoal: "Pour every unanswered jasmine cup, settle the Mothglass window panes, and calm the Apogee Parlor Kettle.",
  deathBy: npc("ot_death", "Teashop Steward Lin", 0, 0, "orig-the-orbiting-teashop", [], { look: OT_LOOK("#264062", "#ffe8b0") }),
  deathLine: (n, t) => `${t} Orbit #${n + 1}. Clip your saucer cleanly onto the brass teacup rail before pouring.`,
  intro: "A quiet brass-legged pavilion skating gently above cirrus clouds, where Mothglass panes keep moonlit snowstorms inside porcelain cups.",
  ending: "Hana pours the last unanswered jasmine pot calmly onto the deck rail as three cloud moths nap beside the saucer.",
  scenes: {
    ot_deck: {
      name: "Orbiting Teashop · Cirrus Promenade",
      w: 38, h: 26, base: "marble", bg: "#0a1222", tint: "rgba(191,232,255,.08)",
      monster: "follower", hounds: [[11, 13], [27, 13], [14, 19], [24, 19]],
      houndLine: "A brass tea cart skated clear across the cloud-deck rail.",
      r: [
        [2, 13, 34, 3, "path"],
        [7, 9, 2, 5, "path"], [18, 9, 3, 15, "path"], [28, 9, 2, 5, "path"],
        [6, 15, 2, 5, "path"], [13, 15, 2, 5, "path"], [25, 15, 2, 5, "path"], [32, 15, 2, 5, "path"],
      ],
      b: [
        { x: 4, y: 4, w: 7, h: 5, name: "Cloud-Top Tea Counter", to: "ot_cloud_counter", c: "#26486e" },
        { x: 15, y: 4, w: 8, h: 5, name: "The Unanswered Booth", to: "ot_unanswered_booth", c: "#3a4068" },
        { x: 26, y: 4, w: 8, h: 5, name: "Mothglass Gallery", to: "ot_mothglass_gallery", c: "#2b525a" },
        { x: 3, y: 18, w: 7, h: 5, name: "Room Behind the Moon", to: "ot_behind_moon", c: "#343062" },
        { x: 11, y: 18, w: 7, h: 5, name: "Storm-in-a-Teacup Bay", to: "ot_teacup_storm", c: "#483c58" },
        { x: 22, y: 18, w: 7, h: 5, name: "The Mountain in the Cup", to: "ot_mountain_cup", c: "#2e4e44" },
        { x: 30, y: 18, w: 7, h: 5, name: "The Apogee Parlor", to: "ot_apogee_parlor", c: "#542c44" },
      ],
      props: [["lampost", 4, 12], ["lampost", 16, 12], ["lampost", 22, 12], ["lampost", 34, 12], ["bench", 19, 16]],
      npcs: [
        npc("ot_host_deck", "Tea Hostess Hana-Sky", 19, 14, "orig-the-orbiting-teashop", [
          "Welcome aboard the high-altitude veranda—step north to Cloud-Top Tea Counter for our brass ladle.",
        ], { look: OT_LOOK("#26486e", "#ffe8b0") }),
      ],
      doors: [],
    },
    ot_cloud_counter: {
      name: "Cloud-Top Tea Counter",
      room: 1, w: 18, h: 10, base: "wood", bg: "#101828",
      props: [["table", 8, 3], ["cabinet", 3, 2], ["lampost", 14, 2]],
      npcs: [
        npc("ot_kettle_master", "Samovar Master Ken-Sky", 6, 5, "orig-the-orbiting-teashop", [
          "Here is our Orbital Samovar Ladle—pour steady tea without letting high-altitude gusts spill a drop.",
        ], { giveWeapon: "ot_orbital_ladle", look: OT_LOOK("#26486e", "#bfe8ff") }),
        npc("ot_kettle_act", "Cirrus Brass Kettle", 12, 5, "orig-the-orbiting-teashop", [
          "Steep a calm jasmine pot above the cloud line for guests who waited ninety years.",
        ], { art: "monument", verb: "Steep", look: OT_LOOK("#ffd878", "#fff0c0") }),
      ],
      doors: [],
    },
    ot_unanswered_booth: {
      name: "Booth of Unanswered Cups",
      room: 1, w: 17, h: 10, base: "carpet", bg: "#141628",
      props: [["desk", 8, 2], ["bench", 4, 5], ["bench", 12, 5]],
      npcs: [
        npc("ot_waitress", "Waitress Yuki-Sky", 8, 5, "orig-the-orbiting-teashop-2", [
          "Every untouched teacup on Booth Four still holds steam from the night someone sent a cloud postcard.",
        ], { look: OT_LOOK("#3a4068", "#ffe8b0") }),
      ],
      doors: [],
    },
    ot_mothglass_gallery: {
      name: "Mothglass Collector's Gallery",
      room: 1, w: 17, h: 10, base: "marble", bg: "#0e1a24",
      props: [["cabinet", 3, 2], ["cabinet", 13, 2], ["lampost", 8, 2]],
      npcs: [
        npc("ot_mothglass_act", "Mothglass Pane Rack", 8, 5, "orig-mothglass", [
          "Turn each silver-winged storm pane toward starlight until winter frost glows blue.",
        ], { art: "cabinet", verb: "Polish Pane", look: OT_LOOK("#2b525a", "#bfe8ff") }),
      ],
      doors: [],
    },
    ot_behind_moon: {
      name: "The Room Behind the Moon",
      room: 1, w: 18, h: 10, base: "stone", bg: "#0c0e22",
      props: [["lampost", 3, 2], ["lampost", 14, 2], ["monument", 9, 2]],
      npcs: [
        npc("ot_moth_boss", "The Mothglass Window Collector", 9, 4, "orig-mothglass-2", [
          "A silver-paned lunar glazier keeping seven unreturned bedroom windows hovering above twilight.",
        ], { art: "monument", verb: "Open Frame", boss: "ot_mothglass_keeper" }),
      ],
      doors: [],
    },
    ot_teacup_storm: {
      name: "Pocket Weather · Storm in a Teacup",
      room: 1, w: 18, h: 10, base: "stone", bg: "#121024",
      props: [["table", 8, 3], ["lampost", 3, 2], ["lampost", 14, 2]],
      npcs: [
        npc("ot_stormcup_act", "Barometer Teacup Tray", 6, 5, "orig-the-pocket-weather", [
          "Tap the porcelain thunderhead rim before a three-inch lightning bolt hops into the sugar bowl.",
        ], { art: "monument", verb: "Calm Storm", look: OT_LOOK("#483c58", "#9fe8ff") }),
        npc("ot_weather_smith", "Tinker Mio-Cup", 12, 5, "orig-the-pocket-weather", [
          "Take the Storm-Teacup Stirrer Sabre—keeps miniature gales strictly inside porcelain edges.",
        ], { giveWeapon: "ot_stormcup_sabre", look: OT_LOOK("#483c58", "#ffe8b0") }),
      ],
      doors: [],
    },
    ot_mountain_cup: {
      name: "The Mountain in the Cup",
      room: 1, w: 17, h: 10, base: "wood", bg: "#101a16",
      props: [["table", 8, 3], ["bench", 4, 6], ["bench", 12, 6]],
      npcs: [
        npc("ot_climber", "Cartographer Kei-Cup", 8, 5, "orig-the-pocket-weather-2", [
          "Look inside the glaze bottom—four whole snow-capped peaks rise slowly when oolong settles.",
        ], { look: OT_LOOK("#2e4e44", "#d8ffe8") }),
      ],
      doors: [],
    },
    ot_apogee_parlor: {
      name: "The Apogee Parlor · High Tea Hearth",
      room: 1, w: 19, h: 11, base: "marble", bg: "#140a1a",
      props: [["lampost", 3, 2], ["lampost", 15, 2], ["monument", 9, 2], ["bench", 4, 7]],
      npcs: [
        npc("ot_boss_npc", "The Unanswered Copper Kettle", 9, 4, "orig-the-orbiting-teashop-2", [
          "An orbiting bronze kettle boiling cloud-dew from forty unanswered twilight tables.",
        ], { art: "monument", verb: "Serve Cup", boss: "ot_unanswered_kettle" }),
        npc("ot_end_host", "Hana-Apogee", 14, 6, "orig-the-orbiting-teashop-2", [
          "Every cup along the orbital deck sits warm and answered under clear night stars.",
        ], { look: OT_LOOK("#542c44", "#ffe8b0") }),
      ],
      doors: [],
    },
  },
  quest: [
    { id: "ot_q1", title: "Tea Above the Clouds", who: "ot_host_deck", goal: "Meet Tea Hostess Hana on the Cirrus Promenade.", say: "Step into Cloud-Top Tea Counter for the Orbital Ladle and inspect Booth of Unanswered Cups.", btn: "Take saucer", story: "orig-the-orbiting-teashop" },
    { id: "ot_q2", title: "Paned with Mothglass", who: "ot_moth_boss", goal: "Open the frame in The Room Behind the Moon.", say: "Clear the Storm-in-a-Teacup Bay south and grab the Stirrer Sabre.", btn: "Polish pane", story: "orig-mothglass-2" },
    { id: "ot_q3", title: "Miniature Tempest", who: "ot_stormcup_act", goal: "Calm the Barometer Teacup Tray.", say: "Peek inside The Mountain in the Cup before ascending to The Apogee Parlor.", btn: "Pour steadily", story: "orig-the-pocket-weather" },
    { id: "ot_q4", title: "The Final Pour", who: "ot_boss_npc", goal: "Serve The Unanswered Copper Kettle in The Apogee Parlor.", say: "Pour the last steeping smoothly so all orbiting booths fall calm.", btn: "Pour final cup", story: "orig-the-orbiting-teashop-2" },
  ],
  relics: [
    { id: "r_ot_saucer", s: "ot_deck", x: 19, y: 12, name: "Magnetized Brass Saucer", text: "Clings upright through any high-altitude crosswind.", story: "orig-the-orbiting-teashop" },
    { id: "r_ot_note", s: "ot_unanswered_booth", x: 12, y: 6, name: "Stained Teacup Envelope", text: "Still smells faintly of jasmine and rain.", story: "orig-the-orbiting-teashop-2" },
    { id: "r_ot_wing", s: "ot_mothglass_gallery", x: 12, y: 6, name: "Mothglass Corner Crystal", text: "Flashes indigo whenever midnight trains cross low cloud.", story: "orig-mothglass" },
    { id: "r_ot_frame", s: "ot_behind_moon", x: 13, y: 5, name: "Back-of-Moon Latch", text: "Opens straight onto quiet starlight.", story: "orig-mothglass-2" },
    { id: "r_ot_cloud", s: "ot_teacup_storm", x: 12, y: 6, name: "Corked Nimbus Spoon", text: "Stirs miniature thunderheads down to peppermint steam.", story: "orig-the-pocket-weather" },
    { id: "r_ot_peak", s: "ot_apogee_parlor", x: 13, y: 4, name: "Porcelain Ridge Seal", text: "Glazed with one golden star above the Apogee rail.", story: "orig-the-pocket-weather-2" },
  ],
};

export function createOrbitTea(st, ctx) {
  const ot = (st.orbitTea ||= { kettleSteeped: false, panePolished: false, stormCalmed: false });

  function interact(e) {
    if (e.id === "ot_kettle_act" && !ot.kettleSteeped) {
      ctx.say(e, "Steep the high-altitude jasmine pot at 212 degrees of starlight?", [
        ["Pour Cirrus Jasmine (+60 mon)", () => {
          ot.kettleSteeped = true; ctx.reward(60); ctx.save(); ctx.ping("done");
          ctx.say(e, "Warm steam curls softly across every sky-veranda railing! (+60 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "ot_mothglass_act" && !ot.panePolished) {
      ctx.say(e, "Buff the frost-patterned Mothglass panes toward moonlight?", [
        ["Polish Mothglass Panes (+55 mon)", () => {
          ot.panePolished = true; ctx.reward(55); ctx.save(); ctx.ping("done");
          ctx.say(e, "Seven glass wings flutter cleanly along the northern showcase! (+55 mon)");
        }, 1],
      ]);
      return true;
    }
    if (e.id === "ot_stormcup_act" && !ot.stormCalmed) {
      ctx.say(e, "Set a cedar saucer softly over the miniature thunderhead cup?", [
        ["Calm Teacup Gale (+65 mon)", () => {
          ot.stormCalmed = true; ctx.reward(65); ctx.save(); ctx.ping("done");
          ctx.say(e, "Tiny thunder rumbles down to gentle kettle rain! (+65 mon)");
        }, 1],
      ]);
      return true;
    }
    return false;
  }

  return { interact, journal: () => ot };
}
