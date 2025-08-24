import { el, tableWrap } from '../ui.js';
import { state } from '../state.js';

export class DashboardPage {
  constructor(){
    this.el = el('div',{},[]);
    this.render();
  }
  render(){
    const totalBelanjaBulan = state.purchase_items.reduce((a,b)=> a + (b.subtotal||0), 0);
    const totalPemakaian = state.usages.reduce((a,b)=> a + (b.qty||0), 0);
    const cards = el('div',{className:'row g-3'},[
      this.kpi('Total Belanja (sum of subtotal)', totalBelanjaBulan.toLocaleString('id-ID')),
      this.kpi('Total Pemakaian (qty)', String(totalPemakaian)),
      this.kpi('Produk', String(state.products.length)),
    ]);
    const info = el('div',{className:'small-muted mt-2'},['* Angka akan lebih akurat bila kategori & satuan telah diisi konsisten.']);
    this.el.replaceChildren(
      el('h4',{},['Dashboard']),
      cards,
      info
    );
  }
  kpi(label, value){
    const c = el('div',{className:'col-12 col-md-4'},[
      el('div',{className:'card p-3'},[
        el('div',{className:'text-secondary small'},[label]),
        el('div',{className:'fs-3 fw-bold'},[value])
      ])
    ]);
    return c;
  }
  onMount(){}
}
