const parts = [
  { id: "spring", name: "Brass Spring", scene: "belltower" },
  { id: "gear", name: "Lost Gear", scene: "lost" },
  { id: "hand", name: "Minute Hand", scene: "admin" },
];
export const CLOCK_ROOM = "bw_clockwork_room";
export function addClockwork(world) {
  world.belltower.doors.push({ x: 13, y: 0, to: CLOCK_ROOM, tx: 8, ty: 7, label: "Enter the Clockwork Room" });
  world[CLOCK_ROOM] = { name: "Clockwork Room", room: 1, w: 17, h: 9, base: "stone", bg: "#151617", tint: "rgba(215,173,68,.10)", props: [["kilnring",4,2],["kilnring",12,2],["desk",8,4],["lampost",3,6],["lampost",13,6]], npcs: [...parts.map((part,index)=>({id:`bw-part-${part.id}`,name:part.name,x:3+index*5,y:4,art:"kilnring",verb:"Recover",clockPart:index})),{id:"bw-clockmaker",name:"Clockmaker Finch",x:8,y:2,art:"desk",verb:"Repair",clockmaker:true}], doors: [{x:8,y:8,to:"belltower",tx:13,ty:1,label:"Back to the Bell Tower"}] };
  parts.forEach((part,index)=>{const scene=world[part.scene];scene.npcs=[...scene.npcs,{id:`bw-loose-part-${part.id}`,name:part.name,x:5+index*4,y:8,art:"kilnring",verb:"Pick up",clockPickup:index}];});
}
export function createClockwork(state,ctx){
  const get=()=>state.clockwork||{parts:[],order:[],running:false}; const save=next=>{state.clockwork=next;ctx.save();};
  const interact=node=>{const s=get();if(node.clockPickup!=null){const part=parts[node.clockPickup];if(!s.parts.includes(part.id)){save({...s,parts:[...s.parts,part.id]});ctx.reward(15);ctx.ping("choice");}ctx.say(node,`${part.name}. It still ticks when held near the tower.`);return true;}if(node.clockmaker){if(s.parts.length<3){ctx.say(node,`The repair bench needs ${3-s.parts.length} more parts.`);return true;}if(s.running){ctx.say(node,"The restored clock is keeping perfect time.");return true;}const order=["spring","gear","hand"],buttons=order.filter(id=>!(s.order||[]).includes(id)).map(id=>["Install "+parts.find(p=>p.id===id).name,()=>{const next=[...(get().order||[]),id];if(next.length===3&&next.join(",")!==order.join(",")){save({...get(),order:[]});return ctx.say(node,"The gears grind and the sequence resets.");}if(next.length===3){save({...get(),order:next,running:true});ctx.reward(150);ctx.ping("done");return ctx.say(node,"The bell rings once at midnight. The tower remembers its time.");}save({...get(),order:next});ctx.closeTalk();}]);ctx.say(node,`Repair sequence ${(s.order||[]).length}/3.`,buttons);return true;}if(node.clockPart!=null){if(!s.parts.includes(parts[node.clockPart].id)){ctx.say(node,"The clockmaker needs this part brought from campus first.");return true;}ctx.say(node,`${parts[node.clockPart].name} fits the repair bench.`);return true;}return false;};
  return {interact,journal:()=>get()};
}
