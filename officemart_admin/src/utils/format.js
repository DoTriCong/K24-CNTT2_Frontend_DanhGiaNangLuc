// Các hàm định dạng dữ liệu hiển thị.
export const DEFAULT_CATEGORY_NAMES = {
  keyboard: 'Bàn phím',
  mouse: 'Chuột',
  monitor: 'Màn hình',
  desk: 'Bàn làm việc',
  chair: 'Ghế văn phòng',
};

export function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
}

export function getStatusText(status) {
  return status === 'active' ? 'Đang bán' : 'Ngừng bán';
}

export function getCategoryName(categoryId, categories = []) {
  const found = categories.find((c) => c.id === categoryId);
  return found ? found.name : DEFAULT_CATEGORY_NAMES[categoryId] || categoryId;
}
