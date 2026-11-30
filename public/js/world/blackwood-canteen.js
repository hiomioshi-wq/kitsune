const ingredients = [
  { id: "aubergine", scene: "cafe", text: "Saffron’s aubergine, still warm from the kitchen." },
  { id: "mint", scene: "greenhouse", text: "A mint leaf that remembers every student who touched it." },
  { id: "pondwater", scene: "pond", text: "Duck pond water, decanted into a clean blue bottle." },
];
export const CANTEEN_ROOM = "bw_midnight_canteen";
export function addCanteen(scenes) {
  scenes.cafe.doors.push({ x: 10, y: 10, to: CANTEEN_ROOM, tx: 8, ty: 7, label: "Enter the Midnight Canteen" });
  scenes[CANTEEN_ROOM] = { name: "Midnight Canteen", room: 1, w: 17, h: 9, base: "lino", bg: "#1d1713", tint: "rgba(237,151,69,.10)", props: [["stove",4,2],["stove",12,2],["table",8,5],["lampost",3,6],["lampost",13,6]], npcs: [{id:"bw-canteen-cook",name:"Night Cook Saffron",x:8,y:3,art:"stove",verb:"Cook",canteenCook:true}], doors: [{x:8,y:8,to:"cafe",tx:10,ty:1,label:"Back to the Cafeteria"}] };
  ingredients.forEach((item,index) => { const scene=scenes[item.scene]; scene.npcs=[...scene.npcs,{id:`bw-ingredient-${item.id}`,name:`Midnight ingredient: ${item.id}`,x:2+index*4,y:8,art:"plant",verb:"Gather",ingredient:index}]; });
}
export function createCanteen(state, ctx) {
  const get = () => state.canteen || { gathered: [], cooked: false };
  const save = (next) => { state.canteen = next; ctx.save(); };
  const interact = (node) => {
    const s=get();
    if(node.ingredient!=null){const item=ingredients[node.ingredient];if(!s.gathered.includes(item.id)){save({...s,gathered:[...s.gathered,item.id]});ctx.reward(15);ctx.ping("choice");}ctx.say(node,item.text);return true;}
    if(!node.canteenCook)return false;
    if(s.cooked){ctx.say(node,"The Midnight Stew is on the menu until sunrise.");return true;}
    if(s.gathered.length<3){ctx.say(node,`The pot needs ${3-s.gathered.length} more ingredients.`);return true;}
    const order=["Aubergine","Mint","Pondwater"], buttons=order.map(item=>["Add "+item,()=>{const next=(get().order||[]).concat(item);if(next.length===3&&next.join(",")!==order.join(",")){save({...get(),order:[]});return ctx.say(node,"The pot rejects the order and resets its simmer.");}if(next.length===3){save({...get(),order:next,cooked:true});ctx.reward(140);ctx.ping("done");return ctx.say(node,"Midnight Stew is ready. It tastes like a campus memory you can keep.");}save({...get(),order:next});ctx.closeTalk();}]);
    ctx.say(node,"Build the recipe in the cook’s order.",buttons);return true;
  };
  return { interact, journal:()=>get() };
}
