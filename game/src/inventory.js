// inventory.js — click an item to select it, then click where to use it.
import { ITEMS } from './data.js';
export function addItem(state, id){
  if(!state.inventory.includes(id)) state.inventory.push(id);
}
export function hasItem(state, id){ return state.inventory.includes(id); }
export function removeItem(state, id){
  state.inventory = state.inventory.filter(x=>x!==id);
  if(state.selected===id) state.selected=null;
}
// The one combine recipe: magnet + string -> magnet on a string.
export function tryCombine(state, a, b){
  const pair=[a,b].sort().join('+');
  if(pair==='magnet+string' && hasItem(state,'magnet') && hasItem(state,'string')){
    removeItem(state,'magnet'); removeItem(state,'string');
    addItem(state,'magnetString'); state.selected='magnetString';
    return 'You tie the magnet to the string. Now it can fish for metal in tight places.';
  }
  return null;
}
export function itemName(id){ return ITEMS[id] ? ITEMS[id].name : id; }
