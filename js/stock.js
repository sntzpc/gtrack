import { state } from './state.js';
import { persist } from './storage.js';
import { nowIso } from './ui.js';

/** Build stock lots from purchase_items; kept in state.stock_lots in real time */
export function rebuildLots(){
  const lots = [];
  const byLot = new Map();
  state.purchase_items.filter(pi=>!pi.is_deleted).forEach(pi=>{
    const key = pi.lot_code;
    if(!byLot.has(key)){
      byLot.set(key, {
        lot_code: key,
        product_id: pi.product_id,
        qty_in: 0,
        qty_used: 0,
        qty_left: 0,
        unit_cost: +pi.unit_price || 0,
        date_in: (state.purchases.find(p=>p.id===pi.purchase_id)?.date) || pi.created_at,
        expiry_date: pi.expiry_date || ''
      });
    }
    const l = byLot.get(key);
    l.qty_in += +pi.qty;
    l.qty_left = Math.max(0, l.qty_in - l.qty_used);
  });
  // apply usages
  state.usages.filter(u=>!u.is_deleted).forEach(u=>{
    const l = byLot.get(u.lot_code);
    if(l){
      l.qty_used += +u.qty;
      l.qty_left = Math.max(0, l.qty_in - l.qty_used);
    }
  });
  byLot.forEach(v=> lots.push(v));
  state.stock_lots = lots;
  persist('stock_lots');
}

export function totalStockByProduct(product_id){
  return state.stock_lots.filter(l=>l.product_id===product_id).reduce((a,b)=>a+b.qty_left,0);
}

export function fifoAllocate(product_id, qty){
  // find lots with qty_left > 0, ordered by (expiry_date??date_in) asc
  const lots = state.stock_lots.filter(l=>l.product_id===product_id && l.qty_left>0)
    .sort((a,b)=> (a.expiry_date||a.date_in).localeCompare(b.expiry_date||b.date_in));
  let left = qty, picks = [];
  for(const lot of lots){
    if(left<=0) break;
    const take = Math.min(left, lot.qty_left);
    picks.push({ lot_code: lot.lot_code, qty: take });
    left -= take;
  }
  if(left>0) return null; // not enough stock
  return picks;
}

export function applyUsagePicks(picks){
  // update in-memory lots quickly; persist full rebuild later if needed
  const byLot = new Map(state.stock_lots.map(l=>[l.lot_code, l]));
  picks.forEach(p=>{
    const l = byLot.get(p.lot_code);
    if(l){
      l.qty_used += p.qty;
      l.qty_left = Math.max(0, l.qty_in - l.qty_used);
    }
  });
  persist('stock_lots');
}
