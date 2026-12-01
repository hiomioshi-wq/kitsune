const badges = [
  { id: "rusk", name: "Rusk's Patrol Badge", scene: "watch", clue: "Rusk's badge is stamped for the south route." },
  { id: "pike", name: "Pike's Gate Badge", scene: "detention_wing", clue: "Pike's badge has a blue gate stripe." },
  { id: "drake", name: "Drake's Monitor Badge", scene: "campus", clue: "Drake's badge carries the old camera seal." },
];
export const SECURITY_ROOM = "bw_security_checkpoint";
export function addSecurity(world) {
  world.watch.doors.push({ x: 1, y: 5, to: SECURITY_ROOM, tx: 8, ty: 7, label: "Enter the Night Checkpoint" });
  world[SECURITY_ROOM] = { name: "Night Security Checkpoint", room: 1, w: 17, h: 9, base: "linoG", bg: "#0d1518", tint: "rgba(98,180,207,.10)", props: [["board",4,2],["screen",12,2],["desk",8,4],["lampost",3,6],["lampost",13,6]], npcs: [...badges.map((badge,index)=>({id:`bw-badge-${badge.id}`,name:badge.name,x:3+index*5,y:4,art:"board",verb:"Inspect",securityBadge:index})),{id:"bw-security-chief",name:"Night Security Chief",x:8,y:2,art:"desk",verb:"Verify",securityChief:true}], doors: [{x:8,y:8,to:"watch",tx:1,ty:5,label:"Back to Campus Police"}] };
  badges.forEach((badge,index)=>{const scene=world[badge.scene];scene.npcs=[...scene.npcs,{id:`bw-loose-badge-${badge.id}`,name:badge.name,x:5+index*4,y:8,art:"board",verb:"Recover",securityPickup:index}];});
}
export function createSecurity(state,ctx){
  const get=()=>state.security||{badges:[],verified:false}; const save=next=>{state.security=next;ctx.save();};
  const interact=node=>{const s=get();if(node.securityPickup!=null){const badge=badges[node.securityPickup];if(!s.badges.includes(badge.id)){save({...s,badges:[...s.badges,badge.id]});ctx.reward(15);ctx.ping("choice");}ctx.say(node,badge.clue);return true;}if(node.securityBadge!=null){ctx.say(node,badges[node.securityBadge].clue);return true;}if(!node.securityChief)return false;if(s.badges.length<3){ctx.say(node,`The checkpoint is missing ${3-s.badges.length} badges.`);return true;}if(s.verified){ctx.say(node,"Your night clearance is active until dawn.");return true;}ctx.say(node,"Verify all three badge seals?",[["Verify seals",()=>{save({...get(),verified:true});ctx.reward(150);ctx.ping("done");ctx.say(node,"All seals match. The night gates recognize your clearance.");}]]);return true;};
  return {interact,journal:()=>get()};
}
