import { el, numberInput, textInput, tableWrap, toast } from '../ui.js';
import { state } from '../state.js';
import { persist } from '../storage.js';
import { fifoAllocate, applyUsagePicks, rebuildLots, totalStockByProduct } from '../stock.js';
import { queueChange } from '../sync.js';
import { Scanner } from '../scanner.js';

export class UsagesPage {
  constructor(){
    this.el = el('div',{});
    this.render();
  }
  render(){
    const bc = textInput('');
    const name = textInput('');
    const qty = numberInput(1,'0.01','0');
    const purpose = textInput('Menu/Keperluan (opsional)');
    const note = textInput('Catatan (opsional)');
    const btnScan = el('button',{className:'btn btn-outline-secondary btn-sm', type:'button'},['Scan']);
    btnScan.addEventListener('click',()=> Scanner.onResult(code=> bc.value = code ));

    const btnUse = el('button',{className:'btn btn-danger', type:'button'},['Catat Pemakaian']);
    btnUse.addEventListener('click',()=>{
      const prod = findProduct(bc.value.trim(), name.value.trim());
      if(!prod){ toast('Produk tidak ditemukan. Isi Nama untuk non-barcode.'); return; }
      const need = +qty.value || 0;
      const picks = fifoAllocate(prod.id, need);
      if(!picks){ toast('Stok tidak cukup.'); return; }
      const now = new Date().toISOString();
      // create multiple usage rows, one per pick
      picks.forEach(pk=>{
        const u = {
          id: crypto.randomUUID(), date: now.slice(0,10), product_id: prod.id,
          qty: pk.qty, lot_code: pk.lot_code, purpose: purpose.value.trim(), note: note.value.trim(),
          device_id: (window.groState?.settings?.deviceId)||'',
          created_at: now, updated_at: now, is_deleted: false
        };
        state.usages.push(u);
        queueChange('Usages','UPSERT', u);
      });
      persist('usages');
      applyUsagePicks(picks);
      toast('Pemakaian dicatat.');
      this.refreshStockNote(prod.id);
      bc.value = name.value = ''; qty.value='1'; purpose.value=''; note.value='';
    });

    this.stockInfo = el('div',{className:'small-muted'});
    const form = el('div',{className:'card p-3 mb-3'},[
      el('div',{className:'row g-2'},[
        this.f('Barcode', el('div',{},[bc, el('div',{className:'mt-1'},[btnScan])])),
        this.f('Nama Produk (non-barcode)', name),
        this.f('Qty', qty),
        this.f('Keperluan', purpose),
        this.f('Catatan', note),
      ]),
      this.stockInfo,
      el('div',{className:'mt-2'},[btnUse])
    ]);

    // Recent usages
    this.tbl = el('table',{className:'table table-sm table-hover nowrap'},[
      el('thead',{},[el('tr',{},[
        el('th',{},['Tanggal']), el('th',{},['Produk']), el('th',{},['Qty']), el('th',{},['Lot'])
      ])])
    ]);
    this.tbody = el('tbody',{}); this.tbl.append(this.tbody);

    this.el.replaceChildren(
      el('h4',{},['Pemakaian (Keluar)']),
      form,
      tableWrap(this.tbl)
    );
    this.refreshTable();
  }

  f(lbl, input){ const g = el('div',{className:'col-12 col-md-4'},[el('label',{className:'form-label small'},[lbl]), input]); return g; }

  refreshTable(){
    const last = [...state.usages].slice(-20).reverse();
    this.tbody.replaceChildren(...last.map(u=>{
      const p = state.products.find(x=>x.id===u.product_id);
      return el('tr',{},[
        el('td',{},[u.date]), el('td',{},[p?.name || '-']), el('td',{},[String(u.qty)]), el('td',{},[u.lot_code])
      ]);
    }));
  }

  refreshStockNote(product_id){
    const qty = totalStockByProduct(product_id);
    const p = state.products.find(x=>x.id===product_id);
    this.stockInfo.textContent = p ? `Sisa stok ${p.name}: ${qty}` : '';
  }

  onMount(){}
}

function findProduct(barcode, name){
  barcode = (barcode||'').trim();
  if(barcode){
    return state.products.find(p=>p.barcode===barcode && !p.is_deleted) || null;
  }
  if(name){
    return state.products.find(p=>p.name.toLowerCase()===name.toLowerCase() && !p.is_deleted) || null;
  }
  return null;
}
