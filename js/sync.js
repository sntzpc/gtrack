import { state } from './state.js';
import { persist } from './storage.js';
import { pull, fullPull, pushQueue } from './api.js';
import { el, toast } from './ui.js';

export function queueChange(table, op, data){
  const item = { client_id: crypto.randomUUID(), table, op, data, ts: new Date().toISOString() };
  state.sync_queue.push(item);
  persist('sync_queue');
}

export async function doPush(btn){
  btn?.setAttribute('disabled','');
  try{
    const res = await pushQueue();
    toast('Push selesai.');
    console.log(res);
  }catch(e){
    toast('Gagal push: '+e.message);
  }finally{
    btn?.removeAttribute('disabled');
  }
}

export async function doPull(btn){
  btn?.setAttribute('disabled','');
  try{
    await pull(state.settings.lastPullAt||'');
    toast('Pull selesai.');
  }catch(e){
    toast('Gagal pull: '+e.message);
  }finally{
    btn?.removeAttribute('disabled');
  }
}

export async function doFullPull(btn){
  btn?.setAttribute('disabled','');
  try{
    await fullPull();
    toast('Sinkron penuh selesai.');
  }catch(e){
    toast('Gagal sinkron penuh: '+e.message);
  }finally{
    btn?.removeAttribute('disabled');
  }
}

export function updateLastSyncLabel(){
  const elLbl = document.getElementById('lblLastSync');
  if(!elLbl) return;
  const s = state.settings;
  const l = [];
  if(s.lastPullAt) l.push('Pull: '+new Date(s.lastPullAt).toLocaleString('id-ID'));
  if(s.lastPushAt) l.push('Push: '+new Date(s.lastPushAt).toLocaleString('id-ID'));
  elLbl.textContent = l.join(' · ');
}
