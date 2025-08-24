export const Units = ['pcs','g','kg','ml','l'];

export function emptyProduct(){
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    name: '', brand:'', barcode:'', sku:'',
    category_id:'', unit:'pcs', unit_factor:1, package_size:1, min_stock:0,
    created_at: now, updated_at: now, is_deleted: false
  };
}
