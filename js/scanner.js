import { toast } from './ui.js';

export const Scanner = {
  _reader: null,
  _controls: null,
  _currentCallback: null,
  _torchOn: false,
  _devices: [],
  _deviceIdx: 0,

  init(){
    const modal = document.getElementById('mdlScanner');
    if(!modal) return;
    modal.addEventListener('shown.bs.modal', ()=>{
      // start scanning with last device
      this.start();
    });
    modal.addEventListener('hidden.bs.modal', ()=>{
      this.stop();
    });
    document.getElementById('btnSwitchCam').addEventListener('click', ()=> this.switchCamera());
    document.getElementById('btnTorch').addEventListener('click', ()=> this.toggleTorch());
  },

  async availableCameras(){
    const devices = await ZXingBrowser.BrowserCodeReader.listVideoInputDevices();
    this._devices = devices || [];
    if(this._deviceIdx >= this._devices.length) this._deviceIdx = 0;
    return this._devices;
  },

  async start(){
    try{
      if(!this._reader) this._reader = new ZXingBrowser.BrowserMultiFormatReader();
      const video = document.getElementById('videoPreview');
      await this.availableCameras();
      const deviceId = this._devices.length ? this._devices[this._deviceIdx].deviceId : undefined;
      this._controls = await this._reader.decodeFromVideoDevice(deviceId, video, (res, err)=>{
        if(res){
          navigator.vibrate?.(50);
          const code = res.getText();
          if(this._currentCallback){
            this._currentCallback(code);
            this._currentCallback = null;
            bootstrap.Modal.getInstance(document.getElementById('mdlScanner'))?.hide();
          }
        }
      });
    }catch(e){
      console.error(e);
      toast('Gagal mengakses kamera.');
    }
  },

  stop(){
    try{
      this._reader?.reset();
      this._controls?.stop();
    }catch(e){}
  },

  onResult(cb){
    this._currentCallback = cb;
    const m = new bootstrap.Modal('#mdlScanner');
    m.show();
  },

  async switchCamera(){
    if(!this._devices.length) await this.availableCameras();
    if(!this._devices.length) return;
    this._deviceIdx = (this._deviceIdx + 1) % this._devices.length;
    this.stop();
    this.start();
  },

  async toggleTorch(){
    try{
      const track = document.getElementById('videoPreview')?.srcObject?.getVideoTracks?.()[0];
      const capabilities = track?.getCapabilities?.();
      if(!capabilities || !capabilities.torch){ toast('Lampu tidak didukung.'); return; }
      this._torchOn = !this._torchOn;
      await track.applyConstraints({ advanced: [{ torch: this._torchOn }] });
    }catch(e){
      toast('Tidak dapat menyalakan lampu.');
    }
  }
};
