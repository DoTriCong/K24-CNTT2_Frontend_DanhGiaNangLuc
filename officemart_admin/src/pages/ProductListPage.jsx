import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getErrorMessage } from '../utils/apiError.js';

const PARAMS = { page: 1, limit: 10 };

export default function ProductListPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | error | success
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const deletingRef = useRef(false);
  const refillRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Tải danh sách (4.2.1). Chạy lại khi bấm "Thử lại".
  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    api
      .get('/products', { params: PARAMS })
      .then((res) => {
        if (cancelled) return;
        setProducts(res.data.data);
        setStatus('success');
      })
      .catch((err) => {
        if (cancelled) return;
        setErrorMessage(getErrorMessage(err));
        setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // Danh mục chỉ để hiển thị tên; lỗi thì dùng tên mặc định.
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

  const handleConfirmDelete = async () => {
    if (!toDelete || deletingRef.current) return;
    deletingRef.current = true;
    setDeleting(true);
    const target = toDelete;
    try {
      await api.delete(`/products/${target.id}`);
      setProducts((prev) => prev.filter((p) => p.id !== target.id));
      showToast('Đã xoá sản phẩm');
      refill();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      deletingRef.current = false;
      setDeleting(false);
      setToDelete(null);
    }
  };

  // Sau khi xoá, lấy lại trang 1 (không hiện loading) để danh sách đủ 10 dòng.
  const refill = () => {
    const mine = ++refillRef.current;
    api
      .get('/products', { params: PARAMS })
      .then((res) => {
        if (mountedRef.current && refillRef.current === mine) setProducts(res.data.data);
      })
      .catch(() => {});
  };

  const handleCancelDelete = useCallback(() => setToDelete(null), []);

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

      {status === 'loading' && (
        <div className="state-box" role="status" data-testid="loading">
          <span className="spinner" aria-hidden="true" /> Đang tải sản phẩm...
        </div>
      )}

      {status === 'error' && (
        <div className="state-box state-error" role="alert">
          <p data-testid="error-message">{errorMessage}</p>
          <button
            type="button"
            className="btn btn-primary"
            data-testid="retry-button"
            onClick={() => setReloadKey((k) => k + 1)}
          >
            Thử lại
          </button>
        </div>
      )}

      {status === 'success' && products.length === 0 && (
        <div className="state-box" data-testid="empty-state">
          Chưa có sản phẩm nào.
        </div>
      )}

      {status === 'success' && products.length > 0 && (
        <ProductTable products={products} categories={categories} onDelete={setToDelete} />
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
