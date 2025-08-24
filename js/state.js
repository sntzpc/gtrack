// js/state.js — REPLACE ALL
export const state = {
  settings: {
    deviceId: '',
    currency: 'IDR',
    minDaysToExpire: 7,
    lastPullAt: '',
    lastPushAt: '',
    // master satuan di sisi klien (dilist di datalist)
    units: ['pcs','g','kg','ml','l']
  },
  products: [],
  categories: [],
  stores: [],           // master toko/sumber (sinkron ke Sheet)
  purchases: [],
  purchase_items: [],
  usages: [],
  adjustments: [],
  stock_lots: [],
  sync_queue: [],
  sync_log: [],
  _index: {}
};
