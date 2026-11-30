const cases = [
  { id: "luna", name: "Luna Voss", clue: "The patient hears the stairwell whisper only after the last bell. Salt tea calms it.", answer: "salt tea" },
  { id: "devon", name: "Devon", clue: "The patient remembers every exam except the one that has not happened. A quiet room helps.", answer: "quiet room" },
  { id: "kevin", name: "Kevin", clue: "The patient apologizes to every printer and is allergic to walnuts. Offer water and a blank form.", answer: "water and form" },
];
export const WELLNESS_ROOM = "bw_wellness_clinic";
export function addWellness(scenes) {
  scenes.union.doors.push({ x: 1, y: 5, to: WELLNESS_ROOM, tx: 8, ty: 7, label: "Enter Student Wellness" });
  scenes[WELLNESS_ROOM] = { name: "Student Wellness Clinic", room: 1, w: 17, h: 9, base: "office", bg: "#18201e", tint: "rgba(101,190,159,.10)", props: [["desk",4,2],["desk",12,2],["sofa",8,5],["lampost",3,6],["lampost",13,6]], npcs: [...cases.map((patient,index) => ({id:`bw-wellness-${patient.id}`,name:patient.name,x:3+index*5,y:4,look:{c:index===0?"#5a3d6e":index===1?"#3a5a4a":"#4a3828",a:"#e8dff0",st:4,sk:2,h:"#2a2020",e:"#222",f:"casual"},verb:"Listen",patient:index})),{id:"bw-clinic-nurse",name:"Clinic Nurse",x:8,y:2,art:"desk",verb:"Treat",nurse:true}], doors: [{x:8,y:8,to:"union",tx:16,ty:5,label:"Back to the Student Union"}] };
}
export function createWellness(state, ctx) {
  const get = () => state.wellness || { listened: [], treated: [] };
  const save = (next) => { state.wellness = next; ctx.save(); };
  const interact = (node) => {
    const s = get();
    if (node.patient != null) { const patient=cases[node.patient]; if(!s.listened.includes(patient.id)){save({...s,listened:[...s.listened,patient.id]});ctx.reward(15);ctx.ping("choice");} ctx.say(node,patient.clue); return true; }
    if (!node.nurse) return false;
    if (s.listened.length < 3) { ctx.say(node, `Listen to every patient before treating them. ${3-s.listened.length} remain.`); return true; }
    const buttons = cases.filter(c=>!s.treated.includes(c.id)).map(c=>["Treat "+c.name,()=>{const actions=["salt tea","quiet room","water and form"];ctx.say(node,`Choose a treatment for ${c.name}.`,actions.map(a=>[a,()=>{if(a!==c.answer)return ctx.say(node,"That treatment misses the important detail. Review the case notes.");save({...get(),treated:[...get().treated,c.id]});ctx.reward(70);ctx.ping("done");ctx.say(node,`${c.name} is safe for the night and leaves a note for the next shift.`);} ]));}]);
    if (!buttons.length) { ctx.say(node,"All three students have treatment plans and follow-up times."); return true; }
    ctx.say(node,`Treatment desk · ${s.treated.length}/3 plans completed.`,buttons); return true;
  };
  return { interact, journal: () => get() };
}
