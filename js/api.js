// js/api.js — REPLACE ALL
import { state } from './state.js';
import { persist } from './storage.js';

// ==== TANAM URL GAS ANDA DI SINI (tanpa trailing slash) ====
const GAS_BASE = 'gas_proxy.php';
// ===========================================================

function gasUrlWithRoute(route){
  const base = GAS_BASE.replace(/\/+$/,'');
  return `${base}?route=${encodeURIComponent(route)}`;
}

// Gunakan text/plain agar tidak memicu preflight OPTIONS
async function post(route, body){
  const res = await fetch(gasUrlWithRoute(route), {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body: JSON.stringify(body || {})
  });
  if(!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function pull(sinceTs=''){
  const data = await post('pull', { sinceTs });
  const tables = ['products','categories','stores','purchases','purchase_items','usages','adjustments'];
  tables.forEach(t=>{
    const local = state[t] || [];
    const idx = new Map(local.map(x=>[x.id, x]));
    (data[t]||[]).forEach(row=>{
      const ex = idx.get(row.id);
      if(!ex || ex.updated_at < row.updated_at) idx.set(row.id, row);
    });
    state[t] = Array.from(idx.values());
  });
  state.settings.lastPullAt = data.serverTs || new Date().toISOString();
  persist('settings');
  tables.forEach(p=>persist(p));
  return data;
}

export async function fullPull(){
  const data = await post('full-pull', {});
  const map = {
    products:'products', categories:'categories', stores:'stores',
    purchases:'purchases', purchase_items:'purchase_items',
    usages:'usages', adjustments:'adjustments'
  };
  for(const [k,v] of Object.entries(map)){
    state[v] = data[k]||[];
    persist(v);
  }
  state.settings.lastPullAt = data.serverTs || new Date().toISOString();
  persist('settings');
  return data;
}

export async function pushQueue(){
  const queue = state.sync_queue.slice();
  if(!queue.length) return { ok:true, results:[] };
  const res = await post('push', { deviceId: state.settings.deviceId, changes: queue });
  if(res.ok){
    const okIds = new Set((res.results||[]).filter(r=>r.status==='ok').map(r=>r.client_id));
    state.sync_queue = state.sync_queue.filter(c=> !okIds.has(c.client_id));
    persist('sync_queue');
    state.settings.lastPushAt = res.serverTs || new Date().toISOString();
    persist('settings');
  }
  return res;
}
