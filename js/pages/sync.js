import { el } from '../ui.js';
import { state } from '../state.js';
import { doPush, doPull, doFullPull, updateLastSyncLabel } from '../sync.js';

export class SyncPage {
  constructor(){
    this.el = el('div',{});
    this.render();
  }
  render(){
    const btnPush = el('button',{className:'btn btn-primary me-2', type:'button'},['Push Perubahan']);
    const btnPull = el('button',{className:'btn btn-outline-primary me-2', type:'button'},['Tarik Perubahan']);
    const btnFull = el('button',{className:'btn btn-outline-danger', type:'button'},['Sinkronisasi Penuh']);

    btnPush.addEventListener('click', async ()=>{ await doPush(btnPush); updateLastSyncLabel(); });
    btnPull.addEventListener('click', async ()=>{ await doPull(btnPull); updateLastSyncLabel(); });
    btnFull.addEventListener('click', async ()=>{ await doFullPull(btnFull); updateLastSyncLabel(); });

    this.el.replaceChildren(
      el('h4',{},['Sinkronisasi']),
      el('div',{className:'card p-3'},[
        el('div',{},['Status Antrian: ', String(state.sync_queue.length), ' perubahan']),
        el('div',{className:'mt-2'},[btnPush, btnPull, btnFull]),
        el('div',{className:'small-muted mt-2'},['Catatan: pastikan Apps Script WebApp URL sudah disetel di menu Pengaturan.'])
      ])
    );
  }
  onMount(){}
}

export { updateLastSyncLabel } from '../sync.js';
