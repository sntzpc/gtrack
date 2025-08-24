/**
 * Google Apps Script - Minimal WebApp for GroTrack
 * Create a Google Sheet with tabs: Products, Categories, Stores, Purchases, PurchaseItems, Usages, Adjustments
 * Set first row as headers matching the field names used below.
 * Deploy as Web App (Anyone with the link).
 */

const SHEETS = ['Products','Categories','Stores','Purchases','PurchaseItems','Usages','Adjustments'];

function doPost(e){
  try{
    const path = (e?.pathInfo || '').toString();
    const body = e?.postData?.contents ? JSON.parse(e.postData.contents) : {};
    if(path==='/pull') return json(pull_(body));
    if(path==='/full-pull') return json(fullPull_());
    if(path==='/push') return json(push_(body));
    return json({ ok:false, error:'Unknown path' }, 404);
  }catch(err){
    return json({ ok:false, error: String(err) }, 500);
  }
}

function json(obj, status=200){
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function ss_(){ return SpreadsheetApp.getActive(); }
function sh_(name){ return ss_().getSheetByName(name) || ss_().insertSheet(name); }

function headers_(sh){
  const rng = sh.getRange(1,1,1,sh.getLastColumn()||1);
  return rng.getValues()[0].map(String);
}

function rows_(sh){
  const lastRow = sh.getLastRow();
  const lastCol = sh.getLastColumn();
  if(lastRow<2 || lastCol<1) return [];
  const vals = sh.getRange(2,1,lastRow-1,lastCol).getValues();
  const hdr = headers_(sh);
  return vals.map(r=>{
    const o = {};
    hdr.forEach((h,i)=> o[h]=r[i]);
    return o;
  });
}

function upsertRow_(sh, obj){
  const hdr = headers_(sh);
  // ensure all headers exist
  const idCol = hdr.indexOf('id');
  if(idCol===-1) throw new Error('Sheet '+sh.getName()+': header "id" not found');
  const data = rows_(sh);
  const idx = data.findIndex(r=> String(r.id) === String(obj.id));
  const rowArr = hdr.map(h=> obj[h]!==undefined ? obj[h] : '');
  if(idx===-1){
    // append
    sh.appendRow(rowArr);
  }else{
    // update
    sh.getRange(idx+2,1,1,hdr.length).setValues([rowArr]);
  }
}

function pull_(body){
  const sinceTs = String(body.sinceTs||'');
  const ret = {};
  SHEETS.forEach(name=>{
    const sh = sh_(name);
    const all = rows_(sh);
    ret[name.toLowerCase()] = sinceTs ? all.filter(r=> !sinceTs || (r.updated_at && r.updated_at>sinceTs)) : all;
  });
  ret.serverTs = new Date().toISOString();
  return ret;
}

function fullPull_(){
  const ret = {};
  SHEETS.forEach(name=>{
    ret[name.toLowerCase()] = rows_(sh_(name));
  });
  ret.serverTs = new Date().toISOString();
  return ret;
}

function push_(body){
  const changes = body.changes || [];
  const results = [];
  const serverTs = new Date().toISOString();
  changes.forEach(ch=>{
    try{
      const table = ch.table;
      if(SHEETS.indexOf(table)===-1) throw new Error('Unknown table '+table);
      const sh = sh_(table);
      const obj = ch.data || {};
      // last-write-wins simplified: server overwrites with client data & set updated_at
      obj.updated_at = serverTs;
      upsertRow_(sh, obj);
      results.push({ client_id: ch.client_id, table, ref_id: obj.id, status: 'ok' });
    }catch(e){
      results.push({ client_id: ch.client_id, status:'error', message: String(e) });
    }
  });
  return { ok:true, results, serverTs };
}
