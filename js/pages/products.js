import { el, textInput, numberInput, select, tableWrap, toast } from '../ui.js';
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
    const name = textInput('');
    const brand = textInput('');
    const barcode = textInput('');
    const sku = textInput('');
    const unit = select(
      ['pcs','g','kg','ml','l'].map(u=>({label:u, value:u})),
      'pcs'
    );
    const minStock = numberInput(0,'1','0');

    const btnScan = el('button',{className:'btn btn-outline-secondary btn-sm', type:'button'},['Scan']);
    btnScan.addEventListener('click',()=> Scanner.onResult(code=> barcode.value = code ));

    const btnAdd = el('button',{className:'btn btn-success mt-2', type:'button'},['Tambah Produk']);
    btnAdd.addEventListener('click',()=>{
      if(!name.value.trim()){ toast('Nama wajib.'); return; }
      const now = new Date().toISOString();
      const p = {
        id: crypto.randomUUID(),
        name: name.value.trim(),
        brand: brand.value.trim(),
        barcode: barcode.value.trim(),
        sku: sku.value.trim(),
        category_id: '',
        unit: unit.value,
        unit_factor: (unit.value==='kg'?1000 : unit.value==='l'?1000 : 1),
        package_size: 1,
        min_stock: +minStock.value || 0,
        created_at: now, updated_at: now, is_deleted: false
      };
      state.products.push(p);
      persist('products');
      queueChange('Products','UPSERT',p);
      toast('Produk ditambah.');
      this.refreshTable();
      name.value = brand.value = barcode.value = sku.value='';
      unit.value='pcs'; minStock.value='0';
    });

    const form = el('div',{className:'card p-3 mb-3'},[
      el('div',{className:'row g-2'},[
        this.f('Nama', name),
        this.f('Merek', brand),
        this.f('Barcode', el('div',{},[barcode, el('div',{className:'mt-1'},[btnScan])])),
        this.f('SKU (untuk non-barcode)', sku),
        this.f('Satuan', unit),
        this.f('Min. Stok', minStock),
      ]),
      btnAdd
    ]);

    this.tbl = el('table',{className:'table table-sm table-hover nowrap'},[
      el('thead',{},[el('tr',{},[
        el('th',{},['Nama']), el('th',{},['Merek']), el('th',{},['Barcode/SKU']),
        el('th',{},['Satuan']), el('th',{},['Min. Stok'])
      ])])
    ]);
    this.tbody = el('tbody',{});
    this.tbl.append(this.tbody);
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

  refreshTable(){
    this.tbody.replaceChildren(...state.products.filter(p=>!p.is_deleted).map(p=>{
      return el('tr',{},[
        el('td',{},[p.name]),
        el('td',{},[p.brand||'-']),
        el('td',{},[p.barcode||p.sku||'-']),
        el('td',{},[p.unit]),
        el('td',{},[String(p.min_stock||0)]),
      ]);
    }));
  }

  onMount(){}
}
