const samples = [
  { id: "pitcher", name: "Pitcher Fern", clue: "Its cup opens only after a silver leaf is nearby." },
  { id: "silver", name: "Silver Leaf", clue: "Its veins glow when planted beside a pitcher fern." },
  { id: "ash", name: "Ash Orchid", clue: "Its roots prefer the warmest tray in the lab." },
];
export const GRAFT_ROOM = "bw_grafting_lab";
export function addGrafting(world) {
  world.greenhouse.doors.push({ x: 1, y: 4, to: GRAFT_ROOM, tx: 8, ty: 7, label: "Enter the Grafting Lab" });
  world[GRAFT_ROOM] = { name: "Greenhouse Grafting Lab", room: 1, w: 17, h: 9, base: "lawn", bg: "#0e1b15", tint: "rgba(84,202,124,.11)", props: [["plant",4,2],["plant",12,2],["tank",8,5],["lampost",3,6],["lampost",13,6]], npcs: [...samples.map((sample,index)=>({id:`bw-sample-${sample.id}`,name:sample.name,x:3+index*5,y:4,art:"plant",verb:"Sample",graftSample:index})),{id:"bw-graft-botanist",name:"Lab Botanist",x:8,y:2,art:"plant",verb:"Graft",graftDesk:true}], doors: [{x:8,y:8,to:"greenhouse",tx:1,ty:4,label:"Back to the Greenhouse"}] };
}
export function createGrafting(state,ctx){
  const get=()=>state.grafting||{samples:[],order:[],bloomed:false}; const save=next=>{state.grafting=next;ctx.save();};
  const interact=node=>{const s=get();if(node.graftSample!=null){const sample=samples[node.graftSample];if(!s.samples.includes(sample.id)){save({...s,samples:[...s.samples,sample.id]});ctx.reward(15);ctx.ping("choice");}ctx.say(node,sample.clue);return true;}if(!node.graftDesk)return false;if(s.bloomed){ctx.say(node,"The hybrid flower is blooming under the lab lamps.");return true;}if(s.samples.length<3){ctx.say(node,`The lab needs ${3-s.samples.length} more samples.`);return true;}const order=["pitcher","silver","ash"],buttons=order.filter(id=>!s.order.includes(id)).map(id=>["Add "+samples.find(x=>x.id===id).name,()=>{const next=[...s.order,id];if(next.length===3&&next.join(",")!==order.join(",")){save({...get(),order:[]});return ctx.say(node,"The graft fails and the tray clears itself.");}if(next.length===3){save({...get(),order:next,bloomed:true});ctx.reward(160);ctx.ping("done");return ctx.say(node,"The hybrid opens a pale flower shaped like a tiny campus gate.");}save({...get(),order:next});ctx.closeTalk();}]);ctx.say(node,`Graft sequence ${s.order.length}/3.`,buttons);return true;};
  return {interact,journal:()=>get()};
}
