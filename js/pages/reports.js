import { el, tableWrap, toast } from '../ui.js';
import { state } from '../state.js';

export class ReportsPage {
  constructor(){
    this.el = el('div',{});
    this.render();
  }
  render(){
    const btnExport = el('button',{className:'btn btn-outline-primary btn-sm', type:'button'},['Export Excel (Semua)']);
    btnExport.addEventListener('click',()=> this.exportAll());

    // Simple pivot-like summaries
    const sumBelanja = state.purchase_items.reduce((a,b)=> a + (b.subtotal||0), 0);
    const sumPemakaianQty = state.usages.reduce((a,b)=> a + (b.qty||0), 0);

    const pane = el('div',{className:'card p-3 mb-3'},[
      el('div',{},[`Total Belanja (Subtotal): `, el('strong',{},[sumBelanja.toLocaleString('id-ID')])]),
      el('div',{},[`Total Pemakaian (Qty): `, el('strong',{},[String(sumPemakaianQty)])]),
      el('div',{className:'mt-2'},[btnExport])
    ]);
    this.el.replaceChildren(
      el('h4',{},['Laporan']),
      pane,
    );
  }

  exportAll(){
    const wb = XLSX.utils.book_new();
    const sheets = {
      Products: state.products,
      Purchases: state.purchases,
      PurchaseItems: state.purchase_items,
      Usages: state.usages,
      Adjustments: state.adjustments,
      StockLots: state.stock_lots
    };
    for(const [name, rows] of Object.entries(sheets)){
      const ws = XLSX.utils.json_to_sheet(rows);
      XLSX.utils.book_append_sheet(wb, ws, name.slice(0,31));
    }
    XLSX.writeFile(wb, 'GroTrack_Export.xlsx');
    toast('Export selesai.');
  }

  onMount(){}
}
