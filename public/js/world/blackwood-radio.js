const broadcasts = [
  { id: "bell", title: "The Early Bell", clue: "The bell tower is three clicks left of the quiet center.", answer: 3 },
  { id: "fog", title: "Fog Line Weather", clue: "The weather report says the signal is two clicks right of the first bell.", answer: 5 },
  { id: "chair", title: "The Empty Chair", clue: "The final voice comes from the frequency between four and six.", answer: 5 },
];
export const RADIO_ROOM = "bw_night_radio";
export function addRadio(scenes) {
  scenes.observatory_bw.doors.push({ x: 8, y: 0, to: RADIO_ROOM, tx: 8, ty: 7, label: "Enter the Night Radio Booth" });
  scenes[RADIO_ROOM] = { name: "Blackwood Night Radio", room: 1, w: 17, h: 9, base: "office", bg: "#090c18", tint: "rgba(63,129,218,.12)", props: [["screen",4,2],["screen",12,2],["desk",8,4],["lampost",3,6],["lampost",13,6]], npcs: [{id:"bw_radio_host",name:"Nora on the Night Shift",x:8,y:3,art:"screen",verb:"Talk",radioHost:true},{id:"bw_radio_console",name:"Shortwave Console",x:8,y:5,art:"desk",verb:"Tune",radioConsole:true}], doors: [{x:8,y:8,to:"observatory_bw",tx:8,ty:1,label:"Back to the Star-Deck"}] };
}
export function createRadio(state, ctx) {
  const get = () => state.radio || { index: 0, tuned: 0, heard: [] };
  const save = (next) => { state.radio = next; ctx.save(); };
  const interact = (node) => {
    const s = get(), b = broadcasts[s.index];
    if (node.radioHost) { ctx.say(node, b ? `${b.title}. ${b.clue}` : "The transmitter is quiet. Every broadcast has been logged."); return true; }
    if (!node.radioConsole) return false;
    if (!b) { ctx.say(node, "The red light is steady. Three broadcasts archived."); return true; }
    const buttons = Array.from({ length: 7 }, (_, n) => ["Set dial to " + n, () => { if (n !== b.answer) return ctx.say(node, "Static bites through the headphones. That frequency has no voice."); save({ ...s, tuned: n, heard: [...s.heard, b.id], index: s.index + 1 }); ctx.reward(40); ctx.ping("done"); ctx.say(node, b.id === "chair" ? "The empty chair answers. The booth records its name and sends the tape to the archive." : "A clean voice comes through. The next broadcast is waiting."); }]);
    ctx.say(node, `Dial position ${s.tuned}. Broadcast ${s.index + 1}/3.`, buttons); return true;
  };
  return { interact, journal: () => get() };
}
