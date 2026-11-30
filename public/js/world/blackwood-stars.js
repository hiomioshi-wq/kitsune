const charts = [
  { id: "fox", name: "The Fox", clue: "The leftmost star connects to the highest point before the tail turns down.", answer: "left-high-tail" },
  { id: "chair", name: "The Empty Chair", clue: "The chair constellation needs a straight seat and one missing leg.", answer: "seat-missing-leg" },
  { id: "bell", name: "The Bell", clue: "The bell hangs from the center star, with two lights below it.", answer: "center-two-below" },
];
export const STAR_ROOM = "bw_star_chart_room";
export function addStars(world) {
  world.observatory_bw.doors.push({ x: 1, y: 5, to: STAR_ROOM, tx: 8, ty: 7, label: "Enter the Star Chart Room" });
  world[STAR_ROOM] = { name: "Star Chart Room", room: 1, w: 17, h: 9, base: "void", bg: "#050713", tint: "rgba(100,145,255,.14)", props: [["screen",4,2],["screen",12,2],["desk",8,4],["lampost",3,6],["lampost",13,6]], npcs: [...charts.map((chart,index)=>({id:`bw-chart-${chart.id}`,name:chart.name,x:3+index*5,y:4,art:"screen",verb:"Study",starChart:index})),{id:"bw-star-telescope",name:"The Meridian Telescope",x:8,y:2,art:"screen",verb:"Align",starTelescope:true}], doors: [{x:8,y:8,to:"observatory_bw",tx:1,ty:5,label:"Back to the Star-Deck"}] };
}
export function createStars(state,ctx){
  const get=()=>state.stars||{studied:[],aligned:[]}; const save=next=>{state.stars=next;ctx.save();};
  const interact=node=>{const s=get();if(node.starChart!=null){const chart=charts[node.starChart];if(!s.studied.includes(chart.id)){save({...s,studied:[...s.studied,chart.id]});ctx.reward(15);ctx.ping("choice");}ctx.say(node,chart.clue);return true;}if(!node.starTelescope)return false;if(s.studied.length<3){ctx.say(node,`The telescope needs ${3-s.studied.length} more chart notes.`);return true;}if(s.aligned.length===3){ctx.say(node,"The midnight alignment is stable. The stars hold their pattern over Blackwood.");return true;}const remaining=charts.filter(c=>!s.aligned.includes(c.id)),buttons=remaining.map(chart=>["Align "+chart.name,()=>{save({...get(),aligned:[...get().aligned,chart.id]});ctx.reward(45);ctx.ping("done");ctx.say(node,`${chart.name} locks into the midnight chart.`);}]);ctx.say(node,`Alignment progress ${s.aligned.length}/3.`,buttons);return true;};
  return {interact,journal:()=>get()};
}
