export const state = {
  settings: {
    gasUrl: '',                 // Apps Script WebApp URL
    sheetUrl: '',               // Optional (for reference)
    deviceId: '',
    currency: 'IDR',
    minDaysToExpire: 7,
    lastPullAt: '',
    lastPushAt: '',
  },
  products: [],
  categories: [],
  stores: [],
  purchases: [],
  purchase_items: [],
  usages: [],
  adjustments: [],
  stock_lots: [],
  sync_queue: [],
  sync_log: [],
  // transient (not persisted directly)
  _index: {}
};
