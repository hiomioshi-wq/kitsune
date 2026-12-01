const markers = [
  { id: "fog", name: "Fog Line Marker", scene: "outside", clue: "The fog marker sits directly south of the campus ring." },
  { id: "pond", name: "Pond Marker", scene: "pond", clue: "The pond marker points east toward the boathouse." },
  { id: "kiln", name: "Kiln Marker", scene: "kiln", clue: "The kiln marker points west toward the old tunnels." },
];
export const MAP_ROOM = "bw_cartography_room";
export function addCartography(world) {
  world.library.doors.push({ x: 16, y: 5, to: MAP_ROOM, tx: 8, ty: 7, label: "Enter Campus Cartography" });
  world[MAP_ROOM] = { name: "Campus Cartography Room", room: 1, w: 17, h: 9, base: "office", bg: "#111923", tint: "rgba(82,151,202,.10)", props: [["table",4,2],["table",12,2],["board",8,5],["lampost",3,6],["lampost",13,6]], npcs: [...markers.map((marker,index)=>({id:`bw-marker-${marker.id}`,name:marker.name,x:3+index*5,y:4,art:"screen",verb:"Survey",mapMarker:index})),{id:"bw-mapmaker",name:"Campus Mapmaker",x:8,y:2,art:"desk",verb:"Plot",mapDesk:true}], doors: [{x:8,y:8,to:"library",tx:16,ty:5,label:"Back to the Library"}] };
  markers.forEach((marker,index)=>{const scene=world[marker.scene];scene.npcs=[...scene.npcs,{id:`bw-field-marker-${marker.id}`,name:marker.name,x:6+index*4,y:6,art:"screen",verb:"Survey",fieldMarker:index}];});
}
export function createCartography(state,ctx){
  const get=()=>state.cartography||{surveyed:[],route:[],charted:false}; const save=next=>{state.cartography=next;ctx.save();};
  const interact=node=>{const s=get();if(node.fieldMarker!=null){const marker=markers[node.fieldMarker];if(!s.surveyed.includes(marker.id)){save({...s,surveyed:[...s.surveyed,marker.id]});ctx.reward(15);ctx.ping("choice");}ctx.say(node,marker.clue);return true;}if(node.mapMarker!=null){ctx.say(node,markers[node.mapMarker].clue);return true;}if(!node.mapDesk)return false;if(s.surveyed.length<3){ctx.say(node,`The map needs ${3-s.surveyed.length} more field surveys.`);return true;}if(s.charted){ctx.say(node,"The campus map is complete. Every road has a name now.");return true;}const order=["fog","pond","kiln"],buttons=order.filter(id=>!s.route.includes(id)).map(id=>["Plot "+markers.find(m=>m.id===id).name,()=>{const next=[...s.route,id];if(next.length===3&&next.join(",")!==order.join(",")){save({...get(),route:[]});return ctx.say(node,"The map folds itself and clears the route. The landmarks were out of order.");}if(next.length===3){save({...get(),route:next,charted:true});ctx.reward(160);ctx.ping("done");return ctx.say(node,"The finished map reveals a road that was missing from every old campus plan.");}save({...get(),route:next});ctx.closeTalk();}]);ctx.say(node,`Route reconstruction ${s.route.length}/3.`,buttons);return true;};
  return {interact,journal:()=>get()};
}
