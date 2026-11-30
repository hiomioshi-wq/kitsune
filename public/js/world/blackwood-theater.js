const scenes = [
  { id: "cue", name: "The Cue", line: "When the bell stops, look toward the empty chair." },
  { id: "door", name: "The Door", line: "Open the door only after the audience stops breathing." },
  { id: "bow", name: "The Bow", line: "Take the final bow together, even if one place is empty." },
];
export const THEATER_ROOM = "bw_student_theater";
export function addTheater(world) {
  world.stadium.doors ||= [];
  world.stadium.doors.push({ x: 8, y: 0, to: THEATER_ROOM, tx: 8, ty: 7, label: "Enter the Student Theater" });
  world[THEATER_ROOM] = { name: "Blackwood Student Theater", room: 1, w: 17, h: 9, base: "wood", bg: "#1b1119", tint: "rgba(214,98,143,.10)", props: [["bench",4,2],["bench",12,2],["lampost",3,6],["lampost",13,6],["board",8,5]], npcs: [...scenes.map((scene,index)=>({id:`bw-scene-${scene.id}`,name:scene.name,x:3+index*5,y:4,art:"book",verb:"Rehearse",theaterScene:index})),{id:"bw-director",name:"The Student Director",x:8,y:2,art:"desk",verb:"Perform",theaterDirector:true}], doors: [{x:8,y:8,to:"stadium",tx:8,ty:1,label:"Back to the Stadium"}] };
}
export function createTheater(state,ctx){
  const get=()=>state.theater||{notes:[],order:[],performed:false}; const save=next=>{state.theater=next;ctx.save();};
  const interact=node=>{const s=get();if(node.theaterScene!=null){const scene=scenes[node.theaterScene];if(!s.notes.includes(scene.id)){save({...s,notes:[...s.notes,scene.id]});ctx.reward(15);ctx.ping("choice");}ctx.say(node,scene.line);return true;}if(!node.theaterDirector)return false;if(s.performed){ctx.say(node,"The curtain is down. The empty chair remains part of the company.");return true;}if(s.notes.length<3){ctx.say(node,`The cast needs ${3-s.notes.length} more rehearsal notes.`);return true;}const order=["cue","door","bow"],buttons=order.filter(id=>!s.order.includes(id)).map(id=>["Stage "+scenes.find(x=>x.id===id).name,()=>{const next=[...s.order,id];if(next.length===3&&next.join(",")!==order.join(",")){save({...get(),order:[]});return ctx.say(node,"The stage manager rings the reset bell. The sequence was wrong.");}if(next.length===3){save({...get(),order:next,performed:true});ctx.reward(160);ctx.ping("done");return ctx.say(node,"The performance lands. Somewhere beyond the curtain, one extra person applauds.");}save({...get(),order:next});ctx.closeTalk();}]);ctx.say(node,`Rehearsal order ${s.order.length}/3.`,buttons);return true;};
  return {interact,journal:()=>get()};
}
