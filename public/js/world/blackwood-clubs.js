const clubs = [
  { id: "union", name: "Student Union", clue: "The Union keeps the first vote in a locked minute book." },
  { id: "library", name: "University Library", clue: "The library copy has the amendment in the margin." },
  { id: "admin", name: "Administration Building", clue: "Administration stamped the final quorum count." },
];
export const CLUB_ROOM = "bw_club_chamber";
export function addClubChamber(scenes) {
  scenes.union.doors.push({ x: 9, y: 9, to: CLUB_ROOM, tx: 8, ty: 7, label: "Enter the Student Clubs Chamber" });
  scenes[CLUB_ROOM] = { name: "Student Clubs Chamber", room: 1, w: 17, h: 9, base: "wood", bg: "#17131d", tint: "rgba(201,154,62,.09)", props: [["table",4,2],["table",12,2],["board",8,5],["lampost",2,6],["lampost",14,6]], npcs: [{id:"bw_club_secretary",name:"Club Secretary",x:8,y:4,art:"desk",verb:"Read",clubDesk:true},{id:"bw_club_charter",name:"The Charter",x:8,y:2,art:"book",verb:"Inspect",clubCharter:true}], doors: [{x:8,y:8,to:"union",tx:9,ty:1,label:"Back to the Student Union"}] };
  clubs.forEach((club, index) => { scenes[club.id].npcs = [...scenes[club.id].npcs, { id: `bw-club-${club.id}`, name: `${club.name} delegate`, x: 2 + index * 5, y: 1, art: "desk", verb: "Question", clubClue: index }]; });
}
export function createClubs(state, ctx) {
  const get = () => state.clubs || { clues: [], votes: [], adopted: false };
  const save = (next) => { state.clubs = next; ctx.save(); };
  const interact = (node) => {
    if (node.clubCharter) { ctx.say(node, "The Charter says approve the proposal, amend its wording, then ratify the final copy."); return true; }
    if (node.clubClue != null) { const s = get(); if (!s.clues.includes(node.clubClue)) { save({...s, clues:[...s.clues,node.clubClue]}); ctx.reward(25); ctx.ping("choice"); } ctx.say(node, clubs[node.clubClue].clue); return true; }
    if (!node.clubDesk) return false;
    const s = get(); if (s.adopted) { ctx.say(node, "The charter is adopted. Every new club has a room and a vote."); return true; }
    if (s.clues.length < 3) { ctx.say(node, `Three source notes are required. ${3-s.clues.length} remain.`); return true; }
    const order = ["Approve", "Amend", "Ratify"], buttons = order.filter(v => !s.votes.includes(v)).map(v => [v, () => { const votes=[...s.votes,v]; if(votes.length===3 && votes.join(",")!==order.join(",")){save({...s,votes:[]});return ctx.say(node,"The chair rejects the minutes. The vote resets.");} if(votes.length===3){save({...s,votes,adopted:true});ctx.reward(180);ctx.ping("done");return ctx.say(node,"The chamber lights turn on. Every club now has a room and a vote.");} save({...s,votes});ctx.closeTalk(); }]);
    ctx.say(node, `All notes are pinned. Vote sequence ${s.votes.length}/3.`, buttons); return true;
  };
  return { interact, journal: () => get() };
}
