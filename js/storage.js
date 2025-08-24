import { state } from './state.js';
import { nanoid, nowIso } from './ui.js';

const KEY_PREFIX = 'grotrack:';
const KEYS = [
  'settings','products','categories','stores','purchases','purchase_items',
  'usages','adjustments','stock_lots','sync_queue','sync_log'
];

export function initStorage(){
  // load all
  KEYS.forEach(k=>{
    const raw = localStorage.getItem(KEY_PREFIX+k);
    if(raw){
      try{ state[k] = JSON.parse(raw); }catch(e){ console.warn('bad json', k); }
    }
  });
  if(!state.settings.deviceId){
    state.settings.deviceId = 'dev_' + Math.random().toString(36).slice(2,8);
    persist('settings');
  }
}

export function persist(key){
  localStorage.setItem(KEY_PREFIX+key, JSON.stringify(state[key]));
}

export function persistAll(){
  KEYS.forEach(persist);
}
