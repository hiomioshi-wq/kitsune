// Availability uses turn indices. A matching lead costs one turn to pursue.
export const HOURS = ["8 PM", "9 PM", "10 PM", "11 PM", "Midnight", "1 AM"];
export const PLACES = {
  quad: "Founders Quad",
  mortality: "Mortality Services",
  archive: "Records Annex",
  station: "Bell Tower",
};

export const CASES = [
  {
    id: "bell", title: "The Unscheduled Bell",
    brief: "The bell rang for a student who was standing right beside you. Now a whole residence hall has been marked absent. Find out who moved the bell's schedule before Mortality Services closes the roll.",
    leads: [
      { id: "roll", at: "mortality", hours: [0, 1], title: "Copy the closing roll", note: "Every missing name belongs to the same residence hall. Each line carries tomorrow's date." },
      { id: "runner", at: "quad", hours: [0, 2], title: "Question the night runner", note: "The runner heard the bell from the quadrangle while the tower clock was still stopped." },
      { id: "work-order", at: "archive", hours: [1, 3], title: "Pull the clockwork order", note: "The contractor fitted a rehearsal cylinder. Its roll call was scheduled one day ahead." },
      { id: "cylinder", at: "station", hours: [2, 4], needs: "work-order", title: "Compare the rehearsal cylinder", note: "The cylinder's punched names match the missing residence hall. Someone left the rehearsal clutch engaged." },
      { id: "exception", at: "mortality", hours: [4, 5], needs: "roll", title: "Get a clerk to hold the roll open", note: "A clerk initials a one-night exception. An official correction can go through before morning." },
      { id: "bulletin", at: "quad", hours: [4, 5], needs: "runner", title: "Find the bulletin editor", note: "The editor can print a verified correction before the first students leave for class." },
    ],
    theories: [
      { id: "rehearsal", label: "A rehearsal mechanism filed tomorrow's attendance", proof: ["roll", "cylinder"] },
      { id: "runner", label: "The night runner impersonated the bell" },
      { id: "clerk", label: "Mortality Services selected the hall deliberately" },
    ],
    dispositions: [
      { id: "office", label: "File the correction with Mortality Services", proof: "exception", reward: "office", result: "The clerk reopens the roll and reserves an after-hours appointment for your next case." },
      { id: "press", label: "Print the correction in the student bulletin", proof: "bulletin", reward: "press", result: "The residents bring the printed correction to morning roll call. The editor offers you a standing tip line." },
    ],
  },
  {
    id: "reply", title: "The Empty Reply",
    brief: "An empty reply-all is changing the location of tomorrow's exam. Half the class has directions to a room demolished years ago. Trace the message and get a correction delivered.",
    leads: [
      { id: "copy", at: "quad", hours: [0, 2], title: "Collect a student's printed timetable", note: "The room field changes whenever a recipient opens the message. The subject and sender stay fixed." },
      { id: "appointment", at: "mortality", hours: [0, 1], access: "office", title: "Use your after-hours appointment", note: "The clerk lends you an address stamp. Its receipt shows how to suspend automatic routing." },
      { id: "tip", at: "quad", hours: [0, 1], access: "press", title: "Follow the editor's tip", note: "The editor passes you a proof with the old route crossed out. Facilities still uses that route in its mail template." },
      { id: "room-key", at: "archive", hours: [1, 3], title: "Check withdrawn room numbers", note: "The old exam hall shares a routing code with a new hall. Both codes are still marked active in the mail register." },
      { id: "register", at: "station", hours: [3, 4], needs: ["room-key", "tip"], title: "Inspect the outgoing mail register", note: "Each reply reapplies the legacy route. The timestamps line up with the room changes on the timetable." },
      { id: "messengers", at: "quad", hours: [4, 5], needs: "copy", title: "Recruit runners for the correction", note: "The residence runners agree to put the correct room on every affected door." },
      { id: "override", at: "mortality", hours: [5], needs: "register", title: "Request a one-use routing override", note: "The night clerk hands over a stamped override that can reach the original recipients." },
    ],
    theories: [
      { id: "route", label: "A retired room route is being reapplied by each reply", proof: ["copy", "register"] },
      { id: "student", label: "A student is sending forged exam notices" },
      { id: "room", label: "The demolished room is physically moving" },
    ],
    dispositions: [
      { id: "override", label: "Send a correction through the original channel", proof: ["appointment", "override"], reward: "routing", result: "The original recipients get a corrected timetable. You keep a blank routing stamp." },
      { id: "runners", label: "Deliver the correction by hand", proof: "messengers", reward: "runners", result: "The runners reach every residence before breakfast. They offer their help on your next shift." },
    ],
  },
  {
    id: "lease", title: "The Hour Under Lease",
    brief: "Students returning after midnight are losing an hour from their clocks. At 1 AM, the missing time will be posted as university property. Work out where it went and decide who should hold it.",
    leads: [
      { id: "watches", at: "quad", hours: [0, 2], title: "Compare the students' watches", note: "The missing hour varies by person. Each subtraction starts at the moment they crossed the quad." },
      { id: "stamp", at: "archive", hours: [0, 1], access: "routing", title: "Trace the lease with your routing stamp", note: "The stamp identifies the escrow clerk, who authorizes a direct return of the hours." },
      { id: "witnesses", at: "quad", hours: [0, 1], access: "runners", title: "Ask the runners to take statements", note: "The runners gather signed watch readings and permissions to hold the recovered time in trust." },
      { id: "lease-copy", at: "archive", hours: [1, 3], title: "Read the temporary-use lease", note: "The lease treats every crossing as consent. The signature page has only a campus map printed on it." },
      { id: "escrow", at: "station", hours: [3, 4], needs: "lease-copy", title: "Check the escrow clock", note: "The escrow clock contains each missing hour, keyed to the gate's crossing log." },
      { id: "waiver", at: "mortality", hours: [4, 5], needs: "escrow", title: "Get the escrow clerk's waiver", note: "The clerk approves an individual return where the crossing log matches a watch reading." },
      { id: "trust", at: "quad", hours: [4, 5], needs: "watches", title: "Collect signatures for a student trustee", note: "The affected students sign a form to put the recovered time under their own stewardship." },
    ],
    theories: [
      { id: "lease", label: "The gate is collecting time under a temporary-use lease", proof: ["watches", "escrow"] },
      { id: "tower", label: "The tower gave everyone the wrong time" },
      { id: "watches", label: "The watches are all running slow" },
    ],
    dispositions: [
      { id: "return", label: "Return each hour to its original owner", proof: ["stamp", "waiver"], reward: "restored", result: "The watches tick forward as students pass back through the gate. Escrow closes at zero." },
      { id: "trust", label: "Place the hours in a student trust", proof: ["witnesses", "trust"], reward: "trustee", result: "The students take custody of the recovered hours and set their own terms for returning them." },
    ],
  },
];
