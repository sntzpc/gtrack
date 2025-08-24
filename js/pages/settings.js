import { el, textInput, toast } from '../ui.js';
import { state } from '../state.js';
import { persist } from '../storage.js';

export class SettingsPage {
  constructor(){
    this.el = el('div',{});
    this.render();
  }
  render(){
    const gasUrl = textInput(state.settings.gasUrl||'');
    const sheetUrl = textInput(state.settings.sheetUrl||'');
    const deviceId = textInput(state.settings.deviceId||'');
    deviceId.disabled = true;

    const btnSave = el('button',{className:'btn btn-success', type:'button'},['Simpan']);
    btnSave.addEventListener('click',()=>{
      state.settings.gasUrl = gasUrl.value.trim().replace(/\/$/,''); // no trailing slash
      state.settings.sheetUrl = sheetUrl.value.trim();
      persist('settings');
      toast('Pengaturan disimpan.');
    });

    this.el.replaceChildren(
      el('h4',{},['Pengaturan']),
      el('div',{className:'card p-3'},[
        this.f('GAS WebApp URL (tanpa slash di akhir)', gasUrl),
        this.f('Google Sheet URL (opsional)', sheetUrl),
        this.f('Device ID', deviceId),
        el('div',{className:'mt-2'},[btnSave])
      ])
    );
  }
  f(lbl,input){ const g=el('div',{className:'mb-2'},[el('label',{className:'form-label small'},[lbl]), input]); return g; }
  onMount(){}
}
