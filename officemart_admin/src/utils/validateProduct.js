// Kiểm tra dữ liệu form sản phẩm (Mục 4.2.2). Trả về object { tênTrường: thôngBáoLỗi }.
const SKU_RE = /^[A-Z]{3}-\d{4}$/;

export const FIELD_ORDER = ['name', 'sku', 'category', 'price', 'stock', 'status'];

export function validateProduct(values) {
  const errors = {};

  const name = values.name.trim();
  if (!name) errors.name = 'Vui lòng nhập tên sản phẩm';
  else if (name.length < 3 || name.length > 100) errors.name = 'Tên sản phẩm phải từ 3 đến 100 ký tự';

  if (!values.sku) errors.sku = 'Vui lòng nhập SKU';
  else if (!SKU_RE.test(values.sku)) {
    errors.sku = 'SKU phải có dạng ABC-1234 (3 chữ in hoa, dấu gạch ngang, 4 chữ số)';
  }

  if (!values.category) errors.category = 'Vui lòng chọn danh mục';

  const priceText = String(values.price).trim();
  const price = Number(priceText);
  if (priceText === '' || !Number.isFinite(price) || price <= 0) {
    errors.price = 'Giá phải là số lớn hơn 0';
  }

  const stockText = String(values.stock).trim();
  const stock = Number(stockText);
  if (stockText === '' || !Number.isInteger(stock) || stock < 0) {
    errors.stock = 'Tồn kho phải là số nguyên không âm';
  }

  return errors;
}

export function toPayload(values) {
  return {
    name: values.name.trim(),
    sku: values.sku,
    category: values.category,
    price: Number(values.price),
    stock: Number(values.stock),
    status: values.status,
  };
}
