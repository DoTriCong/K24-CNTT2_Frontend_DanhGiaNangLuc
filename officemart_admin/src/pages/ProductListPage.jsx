import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Pagination from '../components/Pagination.jsx';
import useProductSearch from '../hooks/useProductSearch.js';
import { useToast } from '../context/ToastContext.jsx';
import { getErrorMessage } from '../utils/apiError.js';

const PAGE_SIZE = 10;
const DEBOUNCE_MS = 400;

// Đọc trang từ URL: số nguyên >= 1, còn lại (abc, -3, 2.5, rỗng) coi là trang 1.
function parsePage(raw) {
  const n = Number(raw);
  return raw !== null && Number.isInteger(n) && n >= 1 ? n : 1;
}

export default function ProductListPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  // ----- Tham số lấy từ URL (nguồn dữ liệu duy nhất, Mục 4.3.3) -----
  const urlQ = (searchParams.get('q') || '').trim();
  const category = searchParams.get('category') || '';
  const rawStatus = searchParams.get('status') || '';
  const status = rawStatus === 'active' || rawStatus === 'inactive' ? rawStatus : '';
  const rawPage = searchParams.get('page');
  const page = parsePage(rawPage);

  const { data, total, loading, error, reload, refresh, removeItem } = useProductSearch({
    q: urlQ,
    category,
    status,
    page,
    limit: PAGE_SIZE,
  });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Ghi thay đổi lên URL. Mỗi lần đổi là một mục lịch sử để Back/Forward hoạt động.
  const updateParams = useCallback(
    (changes, { replace = false } = {}) => {
      setSearchParams(
        (prev) => {
          const merged = new Map(prev.entries());
          Object.entries(changes).forEach(([k, v]) => {
            if (v === '' || v == null || (k === 'page' && Number(v) === 1)) merged.delete(k);
            else merged.set(k, String(v));
          });
          // Thứ tự cố định trên URL: q, category, status, page
          const next = new URLSearchParams();
          ['q', 'category', 'status', 'page'].forEach((k) => {
            if (merged.has(k)) next.set(k, merged.get(k));
          });
          return next;
        },
        { replace },
      );
    },
    [setSearchParams],
  );

  // ----- Ô tìm kiếm: chờ người dùng ngừng gõ 400 ms mới ghi lên URL (và gọi API) -----
  const [searchText, setSearchText] = useState(urlQ);
  const lastWrittenQ = useRef(urlQ);

  useEffect(() => {
    const trimmed = searchText.trim();
    if (trimmed === urlQ) return undefined;
    const timer = setTimeout(() => {
      lastWrittenQ.current = trimmed;
      updateParams({ q: trimmed, page: 1 }); // đổi từ khoá thì về trang 1
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
    // chỉ chạy lại khi người dùng gõ
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  // URL đổi từ bên ngoài (Back/Forward, mở link): cập nhật lại ô tìm kiếm cho khớp.
  useEffect(() => {
    if (urlQ === lastWrittenQ.current) return;
    lastWrittenQ.current = urlQ;
    setSearchText(urlQ);
  }, [urlQ]);

  // ----- Chuẩn hoá URL sai: page=-3, page=abc, status=xyz, page vượt quá số trang -----
  useEffect(() => {
    if (rawPage !== null && rawPage !== String(page)) updateParams({ page }, { replace: true });
  }, [rawPage, page, updateParams]);

  useEffect(() => {
    if (rawStatus !== status) updateParams({ status }, { replace: true });
  }, [rawStatus, status, updateParams]);

  useEffect(() => {
    if (!loading && !error && page > totalPages) updateParams({ page: totalPages }, { replace: true });
  }, [loading, error, page, totalPages, updateParams]);

  // ----- Danh mục cho ô lọc (đồng thời dùng để hiện tên danh mục trong bảng) -----
  const [categories, setCategories] = useState([]);
  useEffect(() => {
    let cancelled = false;
    api
      .get('/categories')
      .then((res) => {
        if (!cancelled) setCategories(res.data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // ----- Xoá sản phẩm (4.2.5) -----
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const deletingRef = useRef(false);

  const handleConfirmDelete = async () => {
    if (!toDelete || deletingRef.current) return;
    deletingRef.current = true;
    setDeleting(true);
    const target = toDelete;
    try {
      await api.delete(`/products/${target.id}`);
      showToast('Đã xoá sản phẩm');
      if (data.length === 1 && page > 1) {
        updateParams({ page: page - 1 }); // xoá dòng cuối của trang: lùi về trang trước
      } else {
        removeItem(target.id);
        refresh(); // lấy lại trang hiện tại để đủ 10 dòng
      }
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      deletingRef.current = false;
      setDeleting(false);
      setToDelete(null);
    }
  };

  const handleCancelDelete = useCallback(() => setToDelete(null), []);

  const showPagination = !error && total > 0;

  return (
    <>
      <div className="content-header">
        <h2 className="page-title">Sản phẩm</h2>
        <button
          type="button"
          className="btn btn-primary"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      <div className="filter-bar">
        <input
          type="search"
          className="filter-input"
          data-testid="search-input"
          aria-label="Tìm theo tên hoặc SKU"
          placeholder="Tìm theo tên hoặc SKU"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <select
          className="filter-select"
          data-testid="category-filter"
          aria-label="Lọc theo danh mục"
          value={category}
          onChange={(e) => updateParams({ category: e.target.value, page: 1 })}
        >
          <option value="">Tất cả danh mục</option>
          {/* Mở thẳng URL khi danh mục chưa tải xong: vẫn hiện giá trị đang lọc */}
          {category && !categories.some((c) => c.id === category) && (
            <option value={category}>{category}</option>
          )}
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select
          className="filter-select"
          data-testid="status-filter"
          aria-label="Lọc theo trạng thái"
          value={status}
          onChange={(e) => updateParams({ status: e.target.value, page: 1 })}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang bán</option>
          <option value="inactive">Ngừng bán</option>
        </select>
      </div>

      {loading && (
        <div className="state-box" role="status" data-testid="loading">
          <span className="spinner" aria-hidden="true" /> Đang tải sản phẩm...
        </div>
      )}

      {!loading && error && (
        <div className="state-box state-error" role="alert">
          <p data-testid="error-message">{error}</p>
          <button type="button" className="btn btn-primary" data-testid="retry-button" onClick={reload}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && data.length === 0 && (
        <div className="state-box" data-testid="empty-state">
          Không có sản phẩm nào.
        </div>
      )}

      {!loading && !error && data.length > 0 && (
        <ProductTable products={data} categories={categories} onDelete={setToDelete} />
      )}

      {showPagination && (
        <Pagination
          page={Math.min(page, totalPages)}
          totalPages={totalPages}
          onChange={(p) => updateParams({ page: p })}
        />
      )}

      {toDelete && (
        <ConfirmDialog
          message={`Bạn có chắc muốn xoá sản phẩm "${toDelete.name}"?`}
          busy={deleting}
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
        />
      )}
    </>
  );
}
