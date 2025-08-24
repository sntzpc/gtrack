// js/pages/settings.js — REPLACE ALL
import { el, textInput, numberInput, tableWrap, toast } from '../ui.js';
import { state } from '../state.js';
import { persist } from '../storage.js';
import { queueChange } from '../sync.js';

export class SettingsPage {
  constructor(){
    this.el = el('div',{});
    this.render();
  }

  render(){
    // ====== Stores (Toko/Sumber) ======
    const inStore = textInput('');
    const btnAddStore = el('button',{className:'btn btn-success btn-sm mt-2', type:'button'},['Tambah Toko/Sumber']);
    btnAddStore.addEventListener('click', ()=> this.addStore(inStore.value.trim()));

    this.tblStores = el('table',{className:'table table-sm table-hover nowrap'},[
      el('thead',{},[el('tr',{},[ el('th',{},['Nama Toko/Sumber']), el('th',{},['Aksi']) ])]),
      this.tbodyStores = el('tbody',{})
    ]);

    // ====== Units (Satuan Produk) ======
    const inUnit = textInput('');
    const btnAddUnit = el('button',{className:'btn btn-success btn-sm mt-2', type:'button'},['Tambah Satuan']);
    btnAddUnit.addEventListener('click', ()=> this.addUnit(inUnit.value.trim()));

    this.tblUnits = el('table',{className:'table table-sm table-hover nowrap'},[
      el('thead',{},[el('tr',{},[ el('th',{},['Satuan']), el('th',{},['Aksi']) ])]),
      this.tbodyUnits = el('tbody',{})
    ]);

    this.el.replaceChildren(
      el('h4',{},['Pengaturan']),
      el('div',{className:'row g-3'},[
        el('div',{className:'col-12 col-lg-6'},[
          el('div',{className:'card p-3'},[
            el('h6',{},['Toko / Sumber']),
            el('div',{},[inStore, btnAddStore]),
            tableWrap(this.tblStores)
          ])
        ]),
        el('div',{className:'col-12 col-lg-6'},[
          el('div',{className:'card p-3'},[
            el('h6',{},['Satuan Produk']),
            el('div',{},[inUnit, btnAddUnit]),
            tableWrap(this.tblUnits)
          ])
        ])
      ])
    );

    this.refreshStores();
    this.refreshUnits();
  }

  addStore(name){
    if(!name) { toast('Nama toko/sumber wajib.'); return; }
    // cek duplikat (case-insensitive)
    const exists = state.stores.find(s=> String(s.name).toLowerCase()===name.toLowerCase() && !s.is_deleted);
    if(exists){ toast('Sudah ada.'); return; }
    const now = new Date().toISOString();
    const s = { id: crypto.randomUUID(), name, note:'', created_at: now, updated_at: now, is_deleted:false };
    state.stores.push(s);
    persist('stores');
    // kirim ke server saat push
    queueChange('Stores','UPSERT', s);
    toast('Toko/Sumber ditambahkan.');
    this.refreshStores();
  }

  removeStore(id){
    const s = state.stores.find(x=>x.id===id);
    if(!s) return;
    s.is_deleted = true;
    s.updated_at = new Date().toISOString();
    persist('stores');
    queueChange('Stores','UPSERT', {...s}); // soft delete
    this.refreshStores();
  }

  refreshStores(){
    this.tbodyStores.replaceChildren(...state.stores.filter(s=>!s.is_deleted).map(s=>{
      const btnDel = el('button',{className:'btn btn-sm btn-outline-danger', type:'button'},['Hapus']);
      btnDel.addEventListener('click', ()=> this.removeStore(s.id));
      return el('tr',{},[
        el('td',{},[s.name]),
        el('td',{},[btnDel])
      ]);
    }));
  }

  addUnit(u){
    if(!u) { toast('Satuan wajib.'); return; }
    const exists = state.settings.units.find(x=> String(x).toLowerCase()===u.toLowerCase());
    if(exists){ toast('Sudah ada.'); return; }
    state.settings.units.push(u);
    persist('settings');
    toast('Satuan ditambahkan.');
    this.refreshUnits();
  }

  removeUnit(u){
    state.settings.units = state.settings.units.filter(x=> String(x).toLowerCase()!==u.toLowerCase());
    persist('settings');
    this.refreshUnits();
  }

  refreshUnits(){
  const units = Array.isArray(state.settings.units) ? state.settings.units : [];
  this.tbodyUnits.replaceChildren(...units.map(u=>{
    const btnDel = el('button',{className:'btn btn-sm btn-outline-danger', type:'button'},['Hapus']);
    btnDel.addEventListener('click', ()=> this.removeUnit(u));
    return el('tr',{},[
      el('td',{},[u]),
      el('td',{},[btnDel])
    ]);
  }));
}

  onMount(){}
}
