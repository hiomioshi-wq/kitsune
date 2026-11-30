const books = [
  { id: "bell", title: "A History of the Early Bell", borrower: "The Bell-Ringer", scene: "belltower" },
  { id: "pond", title: "Duck Governance, Third Edition", borrower: "Trustee Duck", scene: "pond" },
  { id: "printer", title: "Printers That Know Too Much", borrower: "Mina Thread", scene: "library" },
];
export const CHECKOUT_ROOM = "bw_after_hours_checkout";
export function addCheckout(scenes) {
  scenes.library.doors.push({ x: 1, y: 5, to: CHECKOUT_ROOM, tx: 8, ty: 7, label: "Enter After-Hours Checkout" });
  scenes[CHECKOUT_ROOM] = { name: "After-Hours Checkout", room: 1, w: 17, h: 9, base: "wood", bg: "#14141b", tint: "rgba(103,150,218,.10)", props: [["shelf",3,2],["shelf",13,2],["desk",8,4],["lampost",3,6],["lampost",13,6]], npcs: [{id:"bw-checkout-clerk",name:"Checkout Clerk",x:8,y:3,art:"desk",verb:"Return",checkoutDesk:true}], doors: [{x:8,y:8,to:"library",tx:1,ty:5,label:"Back to the Library"}] };
  books.forEach((book,index) => { const scene=scenes[book.scene]; scene.npcs=[...scene.npcs,{id:`bw-book-${book.id}`,name:book.title,x:4+index*4,y:7,art:"book",verb:"Recover",checkoutBook:index}]; });
}
export function createCheckout(state, ctx) {
  const get=()=>state.checkout||{found:[],returned:[]}; const save=next=>{state.checkout=next;ctx.save();};
  const interact=node=>{const s=get(); if(node.checkoutBook!=null){const book=books[node.checkoutBook];if(!s.found.includes(book.id)){save({...s,found:[...s.found,book.id]});ctx.reward(15);ctx.ping("choice");}ctx.say(node,`${book.title}. The checkout card names ${book.borrower}.`);return true;} if(!node.checkoutDesk)return false; if(s.found.length<3){ctx.say(node,`The ledger is missing ${3-s.found.length} books.`);return true;} const remaining=books.filter(book=>!s.returned.includes(book.id)); if(!remaining.length){ctx.say(node,"Every book is back on its shelf and the ledger is balanced.");return true;} ctx.say(node,`Choose a borrower for the next return. ${s.returned.length}/3 returned.`,remaining.map(book=>[book.borrower,()=>{save({...get(),returned:[...get().returned,book.id]});ctx.reward(45);ctx.ping("done");ctx.say(node,`${book.borrower} signs the return slip for ${book.title}.`);} ]));return true;};
  return {interact,journal:()=>get()};
}
