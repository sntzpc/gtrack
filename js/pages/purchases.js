// js/pages/purchases.js — REPLACE ALL
import { el, textInput, numberInput, tableWrap, toast, datalistInput } from '../ui.js';
import { state } from '../state.js';
import { persist } from '../storage.js';
import { queueChange } from '../sync.js';
import { rebuildLots } from '../stock.js';
import { Scanner } from '../scanner.js';

export class PurchasesPage {
  constructor(){
    this.cart = [];
    this.el = el('div',{});
    this.render();
  }
  render(){
    // ---- Store input with datalist ----
    const dlStores = datalistInput('dlStores', state.stores.filter(s=>!s.is_deleted).map(s=>s.name));
    const note = textInput('');

    // cart row inputs
    const bc = textInput('');
    const name = textInput(''); name.placeholder='Nama produk (jika barcode belum dikenal)';
    const qty = numberInput(1,'0.01','0');
    const unitPrice = numberInput(0,'0.01','0');
    const expiry = el('input',{className:'form-control', type:'date'});

    const btnScan = el('button',{className:'btn btn-outline-secondary btn-sm', type:'button'},['Scan']);
    btnScan.addEventListener('click',()=> Scanner.onResult(code=> bc.value = code ));

    const btnAddRow = el('button',{className:'btn btn-outline-success btn-sm', type:'button'},['Tambah ke Keranjang']);
    btnAddRow.addEventListener('click',()=>{
      const prod = findOrCreateProductByBarcode(bc.value.trim(), name.value.trim());
      if(!prod){ toast('Isi nama untuk produk baru.'); return; }
      const row = {
        product_id: prod.id,
        barcode: prod.barcode,
        name: prod.name,
        qty: +qty.value || 0,
        unit_price: +unitPrice.value || 0,
        expiry_date: expiry.value? new Date(expiry.value).toISOString().slice(0,10) : ''
      };
      this.cart.push(row); this.refreshCart();
      bc.value = name.value = ''; qty.value='1'; unitPrice.value='0'; expiry.value='';
    });

    const btnCommit = el('button',{className:'btn btn-success', type:'button'},['Simpan Belanja']);
    btnCommit.addEventListener('click',()=> this.commitPurchase(dlStores.input.value.trim(), note.value.trim()) );

    const form = el('div',{className:'card p-3 mb-3'},[
      el('div',{className:'row g-2'},[
        this.f('Toko/Sumber', dlStores.wrap),
        this.f('Catatan', note),
      ]),
      el('hr'),
      el('div',{className:'row g-2'},[
        this.f('Barcode', el('div',{},[bc, el('div',{className:'mt-1'},[btnScan])])),
        this.f('Nama Produk (untuk baru)', name),
        this.f('Qty', qty),
        this.f('Harga Satuan', unitPrice),
        this.f('Expired (opsional)', expiry),
      ]),
      el('div',{className:'sticky-actions'},[btnAddRow, el('span',{className:'ms-2'},[]), btnCommit])
    ]);

    // cart table
    this.tbl = el('table',{className:'table table-sm table-hover nowrap'},[
      el('thead',{},[el('tr',{},[
        el('th',{},['Barcode/Nama']), el('th',{},['Qty']), el('th',{},['Harga']), el('th',{},['Subtotal']), el('th',{},['Aksi'])
      ])])
    ]);
    this.tbody = el('tbody',{}); this.tbl.append(this.tbody);

    this.el.replaceChildren(
      el('h4',{},['Belanja (Masuk)']),
      form,
      tableWrap(this.tbl)
    );
    this.refreshCart();
  }

  f(lbl, input){ const g = el('div',{className:'col-12 col-md-4'},[el('label',{className:'form-label small'},[lbl]), input]); return g; }

  refreshCart(){
    const rows = this.cart.map((r,i)=>{
      const btnDel = el('button',{className:'btn btn-sm btn-outline-danger', type:'button'},['Hapus']);
      btnDel.addEventListener('click',()=>{ this.cart.splice(i,1); this.refreshCart(); });
      const subtotal = (r.qty||0)*(r.unit_price||0);
      return el('tr',{},[
        el('td',{},[r.barcode || r.name]),
        el('td',{},[String(r.qty)]),
        el('td',{},[String(r.unit_price)]),
        el('td',{},[subtotal.toLocaleString('id-ID')]),
        el('td',{},[btnDel])
      ]);
    });
    this.tbody.replaceChildren(...rows);
  }

  commitPurchase(storeName, note){
    if(!this.cart.length){ toast('Keranjang kosong.'); return; }
    const now = new Date().toISOString();

    // ==== auto-add store if new ====
    let store_id = '';
    if(storeName){
      const exists = state.stores.find(s=> !s.is_deleted && s.name.toLowerCase()===storeName.toLowerCase());
      if(exists){ store_id = exists.id; }
      else{
        const s = { id: crypto.randomUUID(), name: storeName, note:'', created_at: now, updated_at: now, is_deleted:false };
        state.stores.push(s);
        persist('stores');
        queueChange('Stores','UPSERT', s);
        store_id = s.id;
      }
    }

    const pid = crypto.randomUUID();
    const purchase = {
      id: pid, date: now.slice(0,10), store_id, note, total: 0,
      device_id: (window.groState?.settings?.deviceId)||'',
      created_at: now, updated_at: now, is_deleted: false
    };
    state.purchases.push(purchase);
    let total = 0;
    this.cart.forEach((r, idx)=>{
      const it = {
        id: crypto.randomUUID(), purchase_id: pid, product_id: r.product_id,
        qty: r.qty, unit_price: r.unit_price, subtotal: r.qty*r.unit_price,
        expiry_date: r.expiry_date||'', lot_code: pid + '-' + (idx+1),
        created_at: now, updated_at: now, is_deleted: false
      };
      total += it.subtotal;
      state.purchase_items.push(it);
      queueChange('PurchaseItems','UPSERT', it);
    });
    purchase.total = total;
    queueChange('Purchases','UPSERT', purchase);
    persist('purchases'); persist('purchase_items');

    rebuildLots();
    this.cart = []; this.refreshCart();
    toast('Belanja disimpan.');
  }

  onMount(){}
}

function findOrCreateProductByBarcode(barcode, name){
  barcode = (barcode||'').trim();
  if(barcode){
    const ex = state.products.find(p=>p.barcode===barcode && !p.is_deleted);
    if(ex) return ex;
    if(!name) return null;
    const now = new Date().toISOString();
    const p = { id: crypto.randomUUID(), name, brand:'', barcode, sku:'', category_id:'', unit:'pcs', unit_factor:1, package_size:1, min_stock:0, created_at: now, updated_at: now, is_deleted:false };
    state.products.push(p); 
    persist('products');
    queueChange('Products','UPSERT', p);
    return p;
  }else{
    if(!name) return null;
    const ex = state.products.find(p=>p.name.toLowerCase()===name.toLowerCase());
    if(ex) return ex;
    const now = new Date().toISOString();
    const p = { id: crypto.randomUUID(), name, brand:'', barcode:'', sku: 'SKU-'+Math.random().toString(36).slice(2,8), category_id:'', unit:'pcs', unit_factor:1, package_size:1, min_stock:0, created_at: now, updated_at: now, is_deleted:false };
    state.products.push(p); 
    persist('products');
    queueChange('Products','UPSERT', p);
    return p;
  }
}
