const keys = [
  { id: "room6", name: "Room Six Key", text: "Room Six remembers the first lie Madison told Dot and the first one she corrected." },
  { id: "room9", name: "Room Nine Key", text: "Room Nine has a television that only shows towns Madison has not visited yet." },
  { id: "room12", name: "Room Twelve Key", text: "Room Twelve is empty except for a suitcase labeled STAY IF YOU MEAN IT." },
];
export const MOTEL_ROOM = "bw_madison_motel";
export function addMadisonMotel(world) {
  world.bw_madison_diner.doors.push({ x: 8, y: 0, to: MOTEL_ROOM, tx: 8, ty: 7, label: "Enter the Memory Motel" });
  world[MOTEL_ROOM] = { name: "Memory Motel", room: 1, w: 17, h: 9, base: "carpet", bg: "#20131c", tint: "rgba(255,120,158,.10)", props: [["mattress",4,2],["mattress",12,2],["desk",8,4],["lampost",3,6],["lampost",13,6]], npcs: [...keys.map((key,index)=>({id:`bw-motel-key-${key.id}`,name:key.name,x:3+index*5,y:4,art:"desk",verb:"Use",motelKey:index})),{id:"bw-motel-clerk",name:"Motel Clerk",x:8,y:2,art:"desk",verb:"Check in",motelClerk:true}], doors: [{x:8,y:8,to:"bw_madison_diner",tx:8,ty:1,label:"Back to the Memory Diner"}] };
}
export function createMadisonMotel(state,ctx){
  const get=()=>state.madisonMotel||{seen:[],choice:"",checkedIn:false}; const save=next=>{state.madisonMotel=next;ctx.save();};
  const interact=node=>{const s=get();if(node.motelKey!=null){const key=keys[node.motelKey];if(!s.seen.includes(key.id)){save({...s,seen:[...s.seen,key.id]});ctx.reward(20);ctx.ping("choice");}ctx.say(node,key.text);return true;}if(!node.motelClerk)return false;if(s.checkedIn){ctx.say(node,"The Memory Motel has a vacancy with your name on it, but Madison and Dot kept driving.");return true;}if(s.seen.length<3){ctx.say(node,`The clerk needs ${3-s.seen.length} room keys returned.`);return true;}const options=[["Leave the motel",()=>{save({...get(),choice:"leave",checkedIn:true});ctx.reward(140);ctx.ping("done");ctx.say(node,"The clerk returns the deposit. The Buick starts before the room can remember you.");}],["Keep one room",()=>{save({...get(),choice:"stay",checkedIn:true});ctx.reward(140);ctx.ping("done");ctx.say(node,"Madison keeps one key, then gives it to Dot. A room can be a promise when nobody is trapped inside it.");}]];ctx.say(node,"The clerk asks whether Madison is staying or leaving.",options);return true;};
  return {interact,journal:()=>get()};
}
