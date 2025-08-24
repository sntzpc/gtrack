// js/pages/products.js — REPLACE ALL
import { el, textInput, numberInput, datalistInput, tableWrap, toast, confirmDialog } from '../ui.js';
import { state } from '../state.js';
import { persist } from '../storage.js';
import { queueChange } from '../sync.js';
import { Scanner } from '../scanner.js';

export class ProductsPage {
  constructor(){
    this.el = el('div',{});
    this.render();
  }

  render(){
    // --- form tambah ---
    const name = textInput('');
    const brand = textInput('');
    const barcode = textInput('');
    const sku = textInput('');
    const dlUnits = datalistInput('dlUnits', state.settings.units, 'pcs');  // autosuggest
    const minStock = numberInput(0,'1','0');

    const btnScan = el('button',{className:'btn btn-outline-secondary btn-sm', type:'button'},['Scan']);
    btnScan.addEventListener('click',()=> Scanner.onResult(code=> barcode.value = code ));

    const btnAdd = el('button',{className:'btn btn-success mt-2', type:'button'},['Tambah Produk']);
    btnAdd.addEventListener('click',()=> this.addProduct({
      name:name.value, brand:brand.value, barcode:barcode.value, sku:sku.value,
      unit: dlUnits.input.value || 'pcs', min_stock: +minStock.value||0
    }, ()=>{
      name.value = brand.value = barcode.value = sku.value='';
      dlUnits.input.value='pcs'; minStock.value='0';
    }));

    const form = el('div',{className:'card p-3 mb-3'},[
      el('div',{className:'row g-2'},[
        this.f('Nama', name),
        this.f('Merek', brand),
        this.f('Barcode', el('div',{},[barcode, el('div',{className:'mt-1'},[btnScan])])),
        this.f('SKU (untuk non-barcode)', sku),
        this.f('Satuan', dlUnits.wrap),
        this.f('Min. Stok', minStock),
      ]),
      btnAdd
    ]);

    // --- tabel ---
    this.tbl = el('table',{className:'table table-sm table-hover nowrap'},[
      el('thead',{},[el('tr',{},[
        el('th',{},['Nama']),
        el('th',{},['Merek']),
        el('th',{},['Barcode/SKU']),
        el('th',{},['Satuan']),
        el('th',{},['Min. Stok']),
        el('th',{},['Aksi'])
      ])])
    ]);
    this.tbody = el('tbody',{}); this.tbl.append(this.tbody);
    this.refreshTable();

    this.el.replaceChildren(
      el('h4',{},['Produk']),
      form,
      tableWrap(this.tbl)
    );
  }

  f(lbl, input){
    return el('div',{className:'col-12 col-md-4'},[
      el('label',{className:'form-label small'},[lbl]),
      input
    ]);
  }

  addProduct({name,brand,barcode,sku,unit,min_stock}, after){
    name = (name||'').trim();
    if(!name){ toast('Nama wajib.'); return; }
    unit = (unit||'pcs').trim() || 'pcs';

    // auto-append unit baru ke settings.units
    if(!state.settings.units.find(u=>u.toLowerCase()===unit.toLowerCase())){
      state.settings.units.push(unit);
      persist('settings');
    }

    const now = new Date().toISOString();
    const p = {
      id: crypto.randomUUID(),
      name, brand: (brand||'').trim(), barcode:(barcode||'').trim(), sku:(sku||'').trim(),
      category_id: '',
      unit,
      unit_factor: (unit.toLowerCase()==='kg'?1000 : unit.toLowerCase()==='l'?1000 : 1),
      package_size: 1,
      min_stock: +min_stock || 0,
      created_at: now, updated_at: now, is_deleted: false
    };
    state.products.push(p);
    persist('products');
    queueChange('Products','UPSERT', p);
    toast('Produk ditambah.');
    this.refreshTable();
    after?.();
  }

  refreshTable(){
    const rows = state.products.filter(p=>!p.is_deleted).map(p=>{
      const btnEdit = el('button',{className:'btn btn-sm btn-outline-primary me-1', type:'button'},['Edit']);
      btnEdit.addEventListener('click',()=> this.openEdit(p.id));
      const btnDel = el('button',{className:'btn btn-sm btn-outline-danger', type:'button'},['Hapus']);
      btnDel.addEventListener('click', async ()=>{
        const ok = await confirmDialog('Hapus Produk', `Yakin hapus "${p.name}"?`);
        if(!ok) return;
        p.is_deleted = true;
        p.updated_at = new Date().toISOString();
        persist('products');
        queueChange('Products','UPSERT', {...p});
        this.refreshTable();
        toast('Produk dihapus.');
      });

      return el('tr',{},[
        el('td',{},[p.name]),
        el('td',{},[p.brand||'-']),
        el('td',{},[p.barcode||p.sku||'-']),
        el('td',{},[p.unit]),
        el('td',{},[String(p.min_stock||0)]),
        el('td',{},[btnEdit, btnDel]),
      ]);
    });
    this.tbody.replaceChildren(...rows);
  }

  openEdit(id){
    const p = state.products.find(x=>x.id===id);
    if(!p) return;

    const name = textInput(p.name);
    const brand = textInput(p.brand||'');
    const barcode = textInput(p.barcode||'');
    const sku = textInput(p.sku||'');
    const dlUnits = datalistInput('dlUnitsEdit_'+id, state.settings.units, p.unit||'pcs');
    const minStock = numberInput(p.min_stock||0,'1','0');

    const btnScan = el('button',{className:'btn btn-outline-secondary btn-sm', type:'button'},['Scan']);
    btnScan.addEventListener('click',()=> Scanner.onResult(code=> barcode.value = code ));

    const wrap = document.createElement('div');
    const modalId = 'mdl_'+crypto.randomUUID();
    wrap.innerHTML = `
      <div class="modal fade" id="${modalId}" tabindex="-1">
        <div class="modal-dialog modal-dialog-scrollable">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">Edit Produk</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body"></div>
            <div class="modal-footer">
              <button class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
              <button class="btn btn-primary" id="${modalId}_save">Simpan</button>
            </div>
          </div>
        </div>
      </div>`;
    document.body.appendChild(wrap);
    const modalEl = wrap.firstElementChild;
    const body = modalEl.querySelector('.modal-body');

    body.append(
      this.f('Nama', name),
      this.f('Merek', brand),
      this.f('Barcode', el('div',{},[barcode, el('div',{className:'mt-1'},[btnScan])])),
      this.f('SKU', sku),
      this.f('Satuan', dlUnits.wrap),
      this.f('Min. Stok', minStock),
    );

    const m = new bootstrap.Modal(modalEl);
    modalEl.addEventListener('hidden.bs.modal', ()=> wrap.remove());
    modalEl.querySelector('#'+modalId+'_save').addEventListener('click', ()=>{
      if(!name.value.trim()){ toast('Nama wajib.'); return; }
      const unit = (dlUnits.input.value||'pcs').trim()||'pcs';
      if(!state.settings.units.find(u=>u.toLowerCase()===unit.toLowerCase())){
        state.settings.units.push(unit);
        persist('settings');
      }
      p.name = name.value.trim();
      p.brand = brand.value.trim();
      p.barcode = barcode.value.trim();
      p.sku = sku.value.trim();
      p.unit = unit;
      p.unit_factor = (unit.toLowerCase()==='kg'?1000 : unit.toLowerCase()==='l'?1000 : 1);
      p.min_stock = +minStock.value || 0;
      p.updated_at = new Date().toISOString();

      persist('products');
      queueChange('Products','UPSERT', {...p});
      this.refreshTable();
      toast('Produk diperbarui.');
      m.hide();
    });

    m.show();
  }

  onMount(){}
}
