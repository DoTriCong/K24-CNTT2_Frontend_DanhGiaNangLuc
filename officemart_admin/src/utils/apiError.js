// Lấy nội dung lỗi dễ đọc từ lỗi của axios.
export function getErrorMessage(err) {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.code === 'ECONNABORTED') return 'Máy chủ phản hồi quá lâu, vui lòng thử lại';
  if (err?.request && !err?.response) return 'Không kết nối được tới máy chủ';
  return err?.message || 'Đã xảy ra lỗi, vui lòng thử lại';
}
