const debateArguments = [
  { id: "evidence", name: "Evidence", clue: "Lead with the document everyone can inspect." },
  { id: "witness", name: "Witness", clue: "The witness speaks after the record is opened." },
  { id: "verdict", name: "Verdict", clue: "Only then can the chair close the hearing." },
];
export const DEBATE_ROOM = "bw_debate_chamber";
export function addDebate(world) {
  world.admin.doors.push({ x: 8, y: 10, to: DEBATE_ROOM, tx: 8, ty: 7, label: "Enter the Debate Chamber" });
  world[DEBATE_ROOM] = { name: "Blackwood Debate Chamber", room: 1, w: 17, h: 9, base: "stone", bg: "#16151c", tint: "rgba(188,164,104,.10)", props: [["bench",4,2],["bench",12,2],["board",8,5],["lampost",3,6],["lampost",13,6]], npcs: [...debateArguments.map((argument,index)=>({id:`bw-argument-${argument.id}`,name:argument.name,x:3+index*5,y:4,art:"book",verb:"Review",debateArgument:index})),{id:"bw-debate-chair",name:"The Chair",x:8,y:2,art:"desk",verb:"Open hearing",debateChair:true}], doors: [{x:8,y:8,to:"admin",tx:8,ty:1,label:"Back to Administration"}] };
}
export function createDebate(state,ctx){
  const get=()=>state.debate||{reviewed:[],order:[],decided:false}; const save=next=>{state.debate=next;ctx.save();};
  const interact=node=>{const s=get();if(node.debateArgument!=null){const argument=debateArguments[node.debateArgument];if(!s.reviewed.includes(argument.id)){save({...s,reviewed:[...s.reviewed,argument.id]});ctx.reward(15);ctx.ping("choice");}ctx.say(node,argument.clue);return true;}if(!node.debateChair)return false;if(s.decided){ctx.say(node,"The chamber has issued its verdict and sealed the transcript.");return true;}if(s.reviewed.length<3){ctx.say(node,`Review ${3-s.reviewed.length} more statements before opening the hearing.`);return true;}const order=["evidence","witness","verdict"],buttons=order.filter(id=>!s.order.includes(id)).map(id=>["Present "+debateArguments.find(x=>x.id===id).name,()=>{const next=[...s.order,id];if(next.length===3&&next.join(",")!==order.join(",")){save({...get(),order:[]});return ctx.say(node,"The clerk resets the transcript. The argument order was invalid.");}if(next.length===3){save({...get(),order:next,decided:true});ctx.reward(160);ctx.ping("done");return ctx.say(node,"The chair signs the verdict. Blackwood’s transcript gains a new page.");}save({...get(),order:next});ctx.closeTalk();}]);ctx.say(node,`Hearing sequence ${s.order.length}/3.`,buttons);return true;};
  return {interact,journal:()=>get()};
}
