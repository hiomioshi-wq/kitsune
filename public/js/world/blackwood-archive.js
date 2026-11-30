const records = [
  { id: "A", place: "library", text: "The first record begins with the oldest surviving name." },
  { id: "B", place: "admin", text: "The middle record carries the current seal." },
  { id: "C", place: "lost", text: "The final record is filed after the missing student returns." },
];
export const ARCHIVE_ROOM = "bw_living_archive";
export function addArchive(scenes) {
  scenes.library.doors.push({ x: 8, y: 0, to: ARCHIVE_ROOM, tx: 8, ty: 7, label: "Enter the Living Archive" });
  scenes[ARCHIVE_ROOM] = { name: "The Living Archive", room: 1, w: 17, h: 9, base: "wood", bg: "#17151d", tint: "rgba(218,184,104,.09)", props: [["shelf",3,2],["shelf",13,2],["desk",8,4],["lampost",3,6],["lampost",13,6]], npcs: [{id:"bw_archive_clerk",name:"The Catalog Clerk",x:8,y:3,art:"desk",verb:"Consult",archiveDesk:true},{id:"bw_archive_index",name:"The Index",x:8,y:5,art:"book",verb:"Open",archiveIndex:true}], doors: [{x:8,y:8,to:"library",tx:8,ty:1,label:"Back to the Library"}] };
  records.forEach((record, index) => { scenes[record.place].npcs = [...scenes[record.place].npcs, {id:`bw-record-${record.id}`,name:`Misfiled record ${record.id}`,x:3 + index * 4,y:6,art:"book",verb:"Recover",archiveRecord:index}]; });
}
export function createArchive(state, ctx) {
  const get = () => state.archive || { found: [], order: [], restored: false };
  const save = (next) => { state.archive = next; ctx.save(); };
  const interact = (node) => {
    const s = get();
    if (node.archiveRecord != null) { if (!s.found.includes(node.archiveRecord)) { save({...s, found:[...s.found,node.archiveRecord]}); ctx.reward(20); ctx.ping("choice"); } ctx.say(node, records[node.archiveRecord].text); return true; }
    if (node.archiveIndex) { ctx.say(node, "The index asks for the three recovered records in chronological order."); return true; }
    if (!node.archiveDesk) return false;
    if (s.restored) { ctx.say(node, "The shelves are breathing evenly again. Every student has a place in the index."); return true; }
    if (s.found.length < 3) { ctx.say(node, `The clerk is missing ${3-s.found.length} records.`); return true; }
    const buttons = ["A", "B", "C"].filter(id => !s.order.includes(id)).map(id => ["Place record " + id, () => { const order=[...s.order,id]; if(order.length===3 && order.join("")!=="ABC"){save({...s,order:[]});return ctx.say(node,"The shelves shudder and return the cards. The order was wrong.");} if(order.length===3){save({...s,order,restored:true});ctx.reward(150);ctx.ping("done");return ctx.say(node,"The archive exhales. The records settle into their proper lives.");} save({...s,order});ctx.closeTalk(); }]);
    ctx.say(node, `Recovered records ready. Catalog order ${s.order.length}/3.`, buttons); return true;
  };
  return { interact, journal: () => get() };
}
