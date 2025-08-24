import { el, tableWrap, badge } from '../ui.js';
import { state } from '../state.js';
import { rebuildLots, totalStockByProduct } from '../stock.js';

export class InventoryPage {
  constructor(){
    this.el = el('div',{});
    this.render();
  }
  render(){
    rebuildLots();
    this.tbl = el('table',{className:'table table-sm table-hover nowrap'},[
      el('thead',{},[el('tr',{},[
        el('th',{},['Produk']), el('th',{},['Total Stok']), el('th',{},['Lot Aktif (qty_left / exp)'])
      ])])
    ]);
    this.tbody = el('tbody',{}); this.tbl.append(this.tbody);
    this.refreshTable();
    this.el.replaceChildren(
      el('h4',{},['Persediaan']),
      tableWrap(this.tbl)
    );
  }

  refreshTable(){
    const rows = state.products.filter(p=>!p.is_deleted).map(p=>{
      const lots = state.stock_lots.filter(l=>l.product_id===p.id && l.qty_left>0);
      const lotStr = lots.map(l=>`${l.qty_left}${l.expiry_date?(' / '+l.expiry_date):''}`).join(', ') || '-';
      return el('tr',{},[
        el('td',{},[p.name]),
        el('td',{},[String(lots.reduce((a,b)=>a+b.qty_left,0))]),
        el('td',{},[lotStr])
      ]);
    });
    this.tbody.replaceChildren(...rows);
  }
  onMount(){}
}
