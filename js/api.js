import { state } from './state.js';
import { persist } from './storage.js';

async function post(path, body){
  if(!state.settings.gasUrl) throw new Error('Setel GAS WebApp URL di Pengaturan.');
  const res = await fetch(state.settings.gasUrl+path, {
    method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify(body)
  });
  if(!res.ok) throw new Error('HTTP '+res.status);
  return res.json();
}

export async function pull(sinceTs=''){
  const data = await post('/pull', { sinceTs });
  // merge simple last-write-wins by updated_at
  const tables = ['products','categories','stores','purchases','purchase_items','usages','adjustments'];
  tables.forEach(t=>{
    const local = state[t] || [];
    const idx = new Map(local.map(x=>[x.id, x]));
    (data[t]||[]).forEach(row=>{
      const ex = idx.get(row.id);
      if(!ex || ex.updated_at < row.updated_at){
        idx.set(row.id, row);
      }
    });
    state[t] = Array.from(idx.values());
  });
  state.settings.lastPullAt = data.serverTs || new Date().toISOString();
  persist('settings');
  tables.forEach(p=>persist(p));
  return data;
}

export async function fullPull(){
  const data = await post('/full-pull', {});
  // replace all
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
  const res = await post('/push', { deviceId: state.settings.deviceId, changes: queue });
  if(res.ok){
    // remove successful ones (status === 'ok')
    const okIds = new Set((res.results||[]).filter(r=>r.status==='ok').map(r=>r.client_id));
    state.sync_queue = state.sync_queue.filter(c=> !okIds.has(c.client_id));
    persist('sync_queue');
    state.settings.lastPushAt = res.serverTs || new Date().toISOString();
    persist('settings');
  }
  return res;
}
