// js/ui.js — REPLACE ALL
export function qs(sel, root=document){ return root.querySelector(sel); }
export function qsa(sel, root=document){ return Array.from(root.querySelectorAll(sel)); }

export function toast(msg){
  const el = document.getElementById('toastMain');
  document.getElementById('toastBody').textContent = msg;
  const t = bootstrap.Toast.getOrCreateInstance(el);
  t.show();
}

export function nanoid(size=21){
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz-';
  let id = '';
  const bytes = crypto.getRandomValues(new Uint8Array(size));
  for(let i=0;i<size;i++) id += chars[bytes[i] % chars.length];
  return id;
}

export function nowIso(){ return new Date().toISOString(); }
export function fmt(n){ return new Intl.NumberFormat('id-ID').format(n||0); }
export function fmtDate(iso){ if(!iso) return ''; const d = new Date(iso); return d.toLocaleString('id-ID', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:false }); }

export function el(tag, attrs = {}, children = []) {
  const e = document.createElement(tag);

  // set attributes/properties secara aman
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === 'className') {
      e.className = v;
    } else if (k === 'dataset' && v && typeof v === 'object') {
      Object.entries(v).forEach(([dk, dv]) => e.dataset[dk] = dv);
    } else if (k === 'style' && v && typeof v === 'object') {
      Object.assign(e.style, v);
    } else {
      // default: pakai setAttribute; kalau gagal, baru coba set property
      try {
        e.setAttribute(k, v);
      } catch (_) {
        try { e[k] = v; } catch (_) {}
      }
    }
  }

  (children || []).forEach(c => e.append(c));
  return e;
}

export function formGroup(label, input){
  const g = el('div',{className:'mb-2'});
  const l = el('label',{className:'form-label small'},[label]);
  g.append(l, input);
  return g;
}

export function moneyInput(value=0){
  const i = el('input',{className:'form-control', type:'number', min:'0', step:'0.01', value});
  return i;
}

export function numberInput(value=0, step='1', min='0'){
  const i = el('input',{className:'form-control', type:'number', step, min, value});
  return i;
}

export function textInput(value=''){
  const i = el('input',{className:'form-control', type:'text', value});
  return i;
}

export function select(opts=[], value=''){
  const s = el('select',{className:'form-select form-select-sm'});
  s.append(...opts.map(o=>{
    const op = el('option',{value:o.value},[o.label]);
    if(String(o.value)===String(value)) op.selected = true;
    return op;
  }));
  return s;
}

export function datalistInput(listId, values = [], value = '') {
  const wrap = document.createElement('div');
  const dl = document.createElement('datalist');
  dl.id = listId;
  dl.append(...values.map(v => el('option', { value: String(v) })));

  const inp = document.createElement('input');
  inp.type = 'text';
  inp.className = 'form-control';
  inp.value = value || '';
  // penting: gunakan setAttribute untuk atribut 'list'
  inp.setAttribute('list', listId);

  wrap.append(dl, inp);

  return {
    wrap,
    input: inp,
    datalist: dl,
    setValues: (vals = []) => {
      dl.replaceChildren(...vals.map(v => el('option', { value: String(v) })));
    }
  };
}

export function collapseNavbar(){
  const nav = document.getElementById('navMain');
  if(!nav) return;
  const inst = bootstrap.Collapse.getOrCreateInstance(nav, {toggle:false});
  inst.hide();
}

export function tableWrap(table){
  const div = el('div',{className:'table-responsive'});
  div.append(table);
  return div;
}

export function badge(text, cls='bg-secondary'){ return el('span',{className:'badge badge-pill '+cls},[text]); }

export function confirmDialog(title, message){
  return new Promise(res=>{
    const id = 'dlg_'+nanoid(8);
    const html = document.createElement('div');
    html.innerHTML = `
      <div class="modal fade" id="${id}" tabindex="-1"><div class="modal-dialog"><div class="modal-content">
        <div class="modal-header"><h5 class="modal-title">${title}</h5><button class="btn-close" data-bs-dismiss="modal"></button></div>
        <div class="modal-body"><p>${message}</p></div>
        <div class="modal-footer">
          <button class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
          <button class="btn btn-danger" id="${id}_ok">Lanjut</button>
        </div>
      </div></div></div>`;
    document.body.appendChild(html);
    const m = new bootstrap.Modal(html.firstElementChild);
    m.show();
    html.querySelector('#'+id+'_ok').addEventListener('click',()=>{ res(true); m.hide(); html.remove(); });
    html.addEventListener('hidden.bs.modal',()=>{ if(document.body.contains(html)) html.remove(); });
  });
}
