const exhibits = [
  { id: "cupcake", name: "The Cupcake That Failed", text: "The frosting remembers being a promise. Madison remembers deciding not to make it again." },
  { id: "dot", name: "Dot's Driver Seat", text: "The driver's seat is warm even when Dot is standing outside the Buick." },
  { id: "road", name: "A Road With No Name", text: "A blank road waits for someone who will not ask it to become a home." },
];
export const GALLERY_ROOM = "bw_madison_gallery";
export function addMadisonGallery(world) {
  world.bw_madison_annex.doors.push({ x: 8, y: 0, to: GALLERY_ROOM, tx: 8, ty: 7, label: "Enter the Madison Memory Gallery" });
  world[GALLERY_ROOM] = { name: "Madison Memory Gallery", room: 1, w: 17, h: 9, base: "stone", bg: "#18121c", tint: "rgba(255,112,177,.12)", props: [["screen",4,2],["screen",12,2],["lampost",3,6],["lampost",13,6]], npcs: [...exhibits.map((exhibit,index)=>({id:`bw-gallery-${exhibit.id}`,name:exhibit.name,x:3+index*5,y:4,art:"screen",verb:"View",galleryExhibit:index})),{id:"bw-gallery-curator",name:"Gallery Curator Madison",x:8,y:2,cast:"Madison",verb:"Hang",galleryCurator:true}], doors: [{x:8,y:8,to:"bw_madison_annex",tx:8,ty:1,label:"Back to the Roadside Annex"}] };
}
export function createMadisonGallery(state,ctx){
  const get=()=>state.madisonGallery||{seen:[],order:[],opened:false}; const save=next=>{state.madisonGallery=next;ctx.save();};
  const interact=node=>{const s=get();if(node.galleryExhibit!=null){const exhibit=exhibits[node.galleryExhibit];if(!s.seen.includes(exhibit.id)){save({...s,seen:[...s.seen,exhibit.id]});ctx.reward(20);ctx.ping("choice");}ctx.say(node,exhibit.text);return true;}if(!node.galleryCurator)return false;if(s.opened){ctx.say(node,"The gallery is open. Madison hates the cupcake exhibit and visits it every morning.");return true;}if(s.seen.length<3){ctx.say(node,`The curator needs ${3-s.seen.length} more exhibits viewed.`);return true;}const order=["cupcake","dot","road"],buttons=order.filter(id=>!s.order.includes(id)).map(id=>["Hang "+exhibits.find(e=>e.id===id).name,()=>{const next=[...s.order,id];if(next.length===3&&next.join(",")!==order.join(",")){save({...get(),order:[]});return ctx.say(node,"The frames slide off the wall. The exhibit order was wrong.");}if(next.length===3){save({...get(),order:next,opened:true});ctx.reward(180);ctx.ping("done");return ctx.say(node,"The gallery lights come up. Dot says the road painting is the only honest one.");}save({...get(),order:next});ctx.closeTalk();}]);ctx.say(node,`Exhibit arrangement ${s.order.length}/3.`,buttons);return true;};
  return {interact,journal:()=>get()};
}
