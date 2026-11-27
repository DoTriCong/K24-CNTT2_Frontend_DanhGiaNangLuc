// Hook tải danh sách sản phẩm theo từ khoá, danh mục, trạng thái và trang (Mục 4.3.4 ý c).
// Bản sửa của src/ai/useProductSearch_ai.js:
//  - Mỗi lần tham số đổi, request cũ bị huỷ bằng AbortController (cleanup của useEffect).
//  - Kết quả được gắn với bộ tham số đã gửi đi (key). Chỉ kết quả khớp tham số hiện tại mới được hiển thị,
//    nên một phản hồi đến muộn của request cũ không thể ghi đè danh sách.
//  - "loading" được tính từ việc kết quả đang có đã khớp tham số hiện tại hay chưa, nên không có lúc nào
//    danh sách của từ khoá cũ hiện ra dưới ô tìm kiếm của từ khoá mới.
import { useCallback, useEffect, useRef, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';
import { getErrorMessage } from '../utils/apiError.js';

export default function useProductSearch({ q = '', category = '', status = '', page = 1, limit = 10 } = {}) {
  const key = JSON.stringify([q, category, status, page, limit]);

  const [result, setResult] = useState({ key: null, data: [], total: 0, error: null });
  const [reloadTick, setReloadTick] = useState(0);
  const silentRef = useRef(false); // true: tải lại ngầm (sau khi xoá), không hiện loading và bỏ qua lỗi

  useEffect(() => {
    const silent = silentRef.current;
    silentRef.current = false;
    const controller = new AbortController();

    api
      .get('/products', {
        params: {
          q: q || undefined,
          category: category || undefined,
          status: status || undefined,
          page,
          limit,
        },
        signal: controller.signal,
      })
      .then((res) => {
        if (controller.signal.aborted) return;
        setResult({ key, data: res.data.data, total: res.data.total, error: null });
      })
      .catch((err) => {
        if (axios.isCancel(err) || controller.signal.aborted) return; // request cũ bị huỷ: không phải lỗi
        if (silent) return;
        setResult({ key, data: [], total: 0, error: getErrorMessage(err) });
      });

    return () => controller.abort();
    // key đã gói q, category, status, page, limit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, reloadTick]);

  // Thử lại sau lỗi: hiện lại loading và gọi lại API.
  const reload = useCallback(() => {
    setResult((r) => ({ ...r, key: null }));
    setReloadTick((t) => t + 1);
  }, []);

  // Tải lại ngầm với cùng tham số (không hiện loading).
  const refresh = useCallback(() => {
    silentRef.current = true;
    setReloadTick((t) => t + 1);
  }, []);

  // Bỏ một sản phẩm khỏi danh sách đang hiển thị (sau khi xoá thành công).
  const removeItem = useCallback((id) => {
    setResult((r) => ({
      ...r,
      data: r.data.filter((p) => p.id !== id),
      total: Math.max(0, r.total - 1),
    }));
  }, []);

  return {
    data: result.data,
    total: result.total,
    loading: result.key !== key,
    error: result.key === key ? result.error : null,
    reload,
    refresh,
    removeItem,
  };
}
