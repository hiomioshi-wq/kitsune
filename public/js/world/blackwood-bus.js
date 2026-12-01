const stops = [
  { id: "quad", name: "Quad", clue: "The route begins where the last lamp is still lit." },
  { id: "pond", name: "Duck Pond", clue: "The pond comes after the quad and before the far gate." },
  { id: "gate", name: "South Gate", clue: "The South Gate is the final stop before the fog line." },
];
export const BUS_ROOM = "bw_night_bus_depot";
export function addBus(world) {
  world.campus.doors ||= [];
  world.campus.doors.push({ x: 37, y: 51, to: BUS_ROOM, tx: 8, ty: 7, label: "Enter the Night Bus Depot" });
  world[BUS_ROOM] = { name: "Night Bus Depot", room: 1, w: 17, h: 9, base: "stone", bg: "#101820", tint: "rgba(82,164,206,.10)", props: [["car",4,2],["car",12,2],["desk",8,4],["lampost",3,6],["lampost",13,6]], npcs: [...stops.map((stop,index)=>({id:`bw-stop-${stop.id}`,name:stop.name,x:3+index*5,y:4,art:"screen",verb:"Read",busStop:index})),{id:"bw-bus-dispatcher",name:"Night Dispatcher",x:8,y:2,art:"desk",verb:"Dispatch",busDesk:true}], doors: [{x:8,y:8,to:"campus",tx:37,ty:49,label:"Back to Campus"}] };
}
export function createBus(state,ctx){
  const get=()=>state.bus||{read:[],route:[],departed:false}; const save=next=>{state.bus=next;ctx.save();};
  const interact=node=>{const s=get();if(node.busStop!=null){const stop=stops[node.busStop];if(!s.read.includes(stop.id)){save({...s,read:[...s.read,stop.id]});ctx.reward(15);ctx.ping("choice");}ctx.say(node,stop.clue);return true;}if(!node.busDesk)return false;if(s.read.length<3){ctx.say(node,`The route board needs ${3-s.read.length} stop notes.`);return true;}if(s.departed){ctx.say(node,"The night bus has departed. Its lights are still visible beyond the fog.");return true;}const order=["quad","pond","gate"],buttons=order.filter(id=>!s.route.includes(id)).map(id=>["Route to "+stops.find(x=>x.id===id).name,()=>{const next=[...s.route,id];if(next.length===3&&next.join(",")!==order.join(",")){save({...get(),route:[]});return ctx.say(node,"The dispatcher tears up the route card. The stops were out of order.");}if(next.length===3){save({...get(),route:next,departed:true});ctx.reward(160);ctx.ping("done");return ctx.say(node,"The bus doors close. Every passenger reaches the right side of campus.");}save({...get(),route:next});ctx.closeTalk();}]);ctx.say(node,`Route plan ${s.route.length}/3.`,buttons);return true;};
  return {interact,journal:()=>get()};
}
