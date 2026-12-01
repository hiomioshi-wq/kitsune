const tokens = [
  { id: "red", name: "Red Hall Token", scene: "hall" },
  { id: "lost", name: "Lost & Found Token", scene: "lost" },
  { id: "kiln", name: "South Kiln Token", scene: "kiln" },
];
export const MARKET_ROOM = "bw_night_market";
export function addMarket(world) {
  world.union.doors.push({ x: 16, y: 9, to: MARKET_ROOM, tx: 8, ty: 7, label: "Enter the Night Market" });
  world[MARKET_ROOM] = { name: "Blackwood Night Market", room: 1, w: 17, h: 9, base: "lino", bg: "#201522", tint: "rgba(231,111,167,.10)", props: [["table",4,2],["table",12,2],["lampost",3,6],["lampost",13,6]], npcs: [...tokens.map((token,index)=>({id:`bw-token-${token.id}`,name:token.name,x:3+index*5,y:4,art:"vend",verb:"Collect",marketToken:index})),{id:"bw-market-vendor",name:"The Midnight Vendor",x:8,y:2,art:"vend",verb:"Trade",marketVendor:true}], doors: [{x:8,y:8,to:"union",tx:16,ty:1,label:"Back to the Student Union"}] };
  tokens.forEach((token,index)=>{const scene=world[token.scene];scene.npcs=[...scene.npcs,{id:`bw-market-token-${token.id}`,name:token.name,x:3+index*4,y:8,art:"vend",verb:"Pick up",marketPickup:index}];});
}
export function createMarket(state,ctx){
  const get=()=>state.market||{tokens:[],traded:false}; const save=next=>{state.market=next;ctx.save();};
  const interact=node=>{const s=get();if(node.marketPickup!=null){const token=tokens[node.marketPickup];if(!s.tokens.includes(token.id)){save({...s,tokens:[...s.tokens,token.id]});ctx.reward(15);ctx.ping("choice");}ctx.say(node,`${token.name}. The token is warm from someone else's pocket.`);return true;}if(node.marketVendor){if(s.tokens.length<3){ctx.say(node,`The vendor needs ${3-s.tokens.length} more tokens.`);return true;}if(s.traded){ctx.say(node,"The vendor's best item is already in your bag.");return true;}ctx.say(node,"Trade the three tokens for a Blackwood night pass?",[["Trade tokens",()=>{save({...get(),traded:true});ctx.reward(120);ctx.ping("done");ctx.say(node,"The night pass opens every campus gate until dawn.");}]]);return true;}if(!node.marketToken)return false;if(!s.tokens.includes(tokens[node.marketToken].id)){ctx.say(node,"The vendor wants this token before the stall can recognize you.");return true;}ctx.say(node,"A market token clicks into the stall register.");return true;};
  return {interact,journal:()=>get()};
}
