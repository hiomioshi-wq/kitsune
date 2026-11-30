const candidates = [
  { id: "greta", name: "Greta Vance", platform: "records", line: "Every student deserves access to the records, including the embarrassing ones." },
  { id: "imani", name: "Imani Adeyemi", platform: "coffee", line: "A hot drink and a working table solve more problems than a manifesto." },
  { id: "hero", name: "Captain Hero", platform: "broadcast", line: "I will livestream every council meeting, including the parts where the chairs move." },
];
export const ELECTION_ROOM = "bw_election_hall";
export function addElection(scenes) {
  scenes.union.doors.push({ x: 1, y: 9, to: ELECTION_ROOM, tx: 8, ty: 7, label: "Enter the Election Hall" });
  scenes[ELECTION_ROOM] = { name: "Blackwood Election Hall", room: 1, w: 17, h: 9, base: "carpet", bg: "#1b1420", tint: "rgba(214,92,100,.09)", props: [["bench",4,2],["bench",12,2],["board",8,5],["lampost",3,6],["lampost",13,6]], npcs: [...candidates.map((candidate,index) => ({id:`bw-candidate-${candidate.id}`,name:candidate.name,x:3+index*5,y:4,look:{c:index===0?"#5a3d6e":index===1?"#2f6b44":"#8a2424",a:"#e8dff0",st:4,sk:2,h:"#2a2020",e:"#222",f:"smart"},verb:"Interview",candidate:index})), {id:"bw-ballot",name:"Ballot Box",x:8,y:6,art:"cabinet",verb:"Vote",ballot:true}], doors: [{x:8,y:8,to:"union",tx:1,ty:1,label:"Back to the Student Union"}] };
}
export function createElection(state, ctx) {
  const get = () => state.election || { interviewed: [], votes: [], winner: "" };
  const save = (next) => { state.election = next; ctx.save(); };
  const interact = (node) => {
    const s = get();
    if (node.candidate != null) { const c=candidates[node.candidate]; if(!s.interviewed.includes(c.id)){save({...s,interviewed:[...s.interviewed,c.id]});ctx.reward(20);ctx.ping("choice");} ctx.say(node,c.line); return true; }
    if (node.ballot) { if (s.winner) { ctx.say(node, `The ballot is sealed. ${candidates.find(c=>c.id===s.winner)?.name} won.`); return true; } if(s.interviewed.length<3){ctx.say(node,"Interview every candidate before voting.");return true;} ctx.say(node,"Choose the platform you trust.",candidates.map(c=>[c.name,()=>{vote(c.id);ctx.say(node,`${c.name} wins the election. The Union posts the result at midnight.`);} ])); return true; }
    return false;
  };
  const vote = (candidateId) => {
    const s=get(), c=candidates.find(item=>item.id===candidateId); if(!c || s.winner || s.interviewed.length<3) return false;
    save({...s,votes:[...s.votes,candidateId],winner:candidateId}); ctx.reward(100); ctx.ping("done"); return true;
  };
  return { interact, vote, candidates, journal: () => get() };
}
