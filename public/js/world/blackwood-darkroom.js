// Gazette assignments reveal different subjects with different light and filters.
const filters = ["Clear", "Amber", "Violet"];
const assignments = [
  {
    id: "bw_negative_attic", parent: "dorms", door: [13, 0, 13, 1],
    name: "Residence Drying Loft", lights: ["House lights", "Red safelight"], tint: "rgba(178,63,78,.14)",
    witness: "Mara, the Night Porter",
    hint: "The uniform hangs on the west line under ordinary light. Amber glass picks out the missing badge. The east-line mirror keeps its old tenant under red light, but only violet glass sees past the silver.",
    shots: [
      { title: "The Empty Uniform", prop: "rack", light: 0, filter: "Amber", caption: "An empty uniform with a porter’s badge dated three years after the last shift." },
      { title: "The Tenant in the Silver", prop: "screen", light: 1, filter: "Violet", caption: "Six tenants wave from the mirror. The loft has keys for five." },
    ],
  },
  {
    id: "bw_negative_pond", parent: "pond", door: [11, 0, 11, 1],
    name: "The Flood Mark Jetty", lights: ["Shutter open", "Shutter closed"], tint: "rgba(61,157,167,.14)",
    witness: "Nessa, the Pond Keeper",
    hint: "Leave the shutter open on the west marker and keep the glass clear. Close it for the east ticket rack. Amber glass brings the original ink back.",
    shots: [
      { title: "The Higher Waterline", prop: "monument", light: 0, filter: "Clear", caption: "The newest flood mark runs across the sky in the reflection." },
      { title: "The Unused Return", prop: "rack", light: 1, filter: "Amber", caption: "Every ticket was punched for a return trip. None of the dates have happened yet." },
    ],
  },
  {
    id: "bw_negative_roof", parent: "roof", door: [12, 0, 12, 1],
    name: "Gargoyle Watch Platform", lights: ["Lamp lit", "Lamp dark"], tint: "rgba(116,108,209,.16)",
    witness: "The Relief Gargoyle",
    hint: "Violet glass sees the west perch’s shadow with the lamp on. The east lantern writes in its own light. Turn off the lamp and use clear glass for that one.",
    shots: [
      { title: "Permission to Land", prop: "statue", light: 0, filter: "Violet", caption: "The gargoyle’s shadow is holding a tiny clipboard of approved landing spots." },
      { title: "The Last Light", prop: "lampost", light: 1, filter: "Clear", caption: "A lantern asks the next shift to keep one window lit for the people below." },
    ],
  },
];

const darkroom = "bw_gazette_darkroom";

export function addDarkroom(scenes) {
  scenes.newspaper.doors.push({ x: 8, y: 0, to: darkroom, tx: 8, ty: 7, label: "Enter the Gazette Darkroom" });
  scenes[darkroom] = {
    name: "The Gazette Darkroom", room: 1, w: 17, h: 9, base: "wood", bg: "#190e17",
    tint: "rgba(176,46,76,.14)",
    props: [["lampost", 3, 2], ["lampost", 13, 2], ["table", 5, 4], ["table", 11, 4], ["printer", 7, 2]],
    npcs: [{ id: "bw-photo-editor", name: "June, the Photo Editor", x: 8, y: 4, look: { c: "#593748", a: "#edba86", st: 4, sk: 2, h: "#332636", e: "#222", f: "apron" }, photoDesk: true }],
    doors: [{ x: 8, y: 8, to: "newspaper", tx: 8, ty: 1, label: "Back to the Blackwood Gazette" }],
  };

  for (const job of assignments) {
    const [x, y, tx, ty] = job.door;
    const parent = scenes[job.parent];
    parent.doors.push({ x, y, to: job.id, tx: 8, ty: 8, label: "Enter " + job.name });
    scenes[job.id] = {
      name: job.name, room: 1, w: 17, h: 10, base: "stone", bg: "#151820", tint: job.tint, photoSite: job.id,
      r: [[2, 2, 13, 4, "wood"]],
      props: job.shots.map((shot, index) => [shot.prop, 4 + index * 8, 2]),
      npcs: [
        { id: job.id + "-witness", name: job.witness, x: 8, y: 3, lines: [job.hint] },
        { id: job.id + "-light", name: "Lighting control", x: 8, y: 6, art: "screen", verb: "Use", photoLight: true },
        ...job.shots.map((shot, index) => ({
          id: job.id + "-stand-" + index, name: index ? "East tripod" : "West tripod",
          x: 4 + index * 8, y: 5, art: "desk", verb: "Use", photoShot: index,
        })),
      ],
      doors: [{ x: 8, y: 9, to: job.parent, tx, ty, label: "Back to " + parent.name }],
    };
  }
}

export function createDarkroom(state, ctx) {
  const progress = () => state.darkroom || {};
  const key = (job, index) => job.id + "-" + index;
  const exposed = (job, index) => !!progress().negatives?.[key(job, index)];
  const complete = (job) => job.shots.every((_, index) => exposed(job, index));
  const write = (values) => {
    state.darkroom = { ...progress(), ...values };
    ctx.save();
  };

  function desk(node) {
    if (!progress().camera) {
      return ctx.say(node, "The Gazette has three assignments and one borrowed camera. Read the witness notes on site, set the lighting, then try a filter at each tripod. Bring back both negatives from each location.", [["Borrow the camera", () => {
        write({ camera: true });
        desk(node);
      }]]);
    }
    const ready = assignments.filter((job) => complete(job) && !progress().published?.[job.id]);
    const buttons = ready.map((job) => ["Publish " + job.name, () => {
      write({ published: { ...progress().published, [job.id]: true } });
      ctx.reward(80);
      ctx.ping("done");
      desk(node);
    }]);
    const published = Object.keys(progress().published || {}).length;
    if (published === assignments.length && !progress().cover) {
      for (const job of assignments) {
        const title = job.shots[0].title;
        buttons.push(["Front page: " + title, () => {
          write({ cover: title });
          ctx.reward(100);
          ctx.ping("done");
          desk(node);
        }]);
      }
    }
    const line = progress().cover
      ? "Tonight’s edition leads with “" + progress().cover + "”. We left a copy in your case file."
      : published === assignments.length
        ? "All three photo stories are in print. Choose tonight’s front page."
        : `Published ${published}/${assignments.length} photo stories. Bring back both negatives from a location to publish its spread.`;
    ctx.say(node, line, buttons);
  }

  function interact(node, site) {
    if (node.photoDesk) {
      desk(node);
      return true;
    }
    if (!node.photoLight && node.photoShot === undefined) return false;

    const job = assignments.find(({ id }) => id === site);
    const light = progress().lights?.[site] || 0;
    if (node.photoLight) {
      ctx.say(node, job.lights[light] + ".", [[job.lights[1 - light], () => {
        write({ lights: { ...progress().lights, [site]: 1 - light } });
        ctx.closeTalk();
      }]]);
    } else if (!progress().camera) {
      ctx.say(node, "Borrow a camera from June in the Gazette Darkroom first.");
    } else {
      const index = node.photoShot;
      const shot = job.shots[index];
      ctx.say(node, exposed(job, index) ? shot.caption : job.lights[light] + ". Choose a lens filter.", exposed(job, index) ? [] : filters.map((filter) => [filter + " exposure", () => {
        if (shot.light !== light || shot.filter !== filter) {
          const fault = shot.light !== light ? "The subject stayed hidden in this light." : "The filter washed out the subject.";
          return ctx.say(node, fault + " Check the witness’s advice and try again.");
        }
        write({ negatives: { ...progress().negatives, [key(job, index)]: true } });
        ctx.ping("done");
        ctx.say(node, "Negative saved. " + shot.caption);
      }]));
    }
    return true;
  }

  const journal = () => ({
    cover: progress().cover,
    assignments: assignments.map((job) => ({
      name: job.name, parent: ctx.sceneName(job.parent), published: !!progress().published?.[job.id],
      shots: job.shots.filter((_, index) => exposed(job, index)),
    })),
  });
  const lighting = (site) => site && progress().lights?.[site] === 1;

  return { interact, journal, lighting };
}
