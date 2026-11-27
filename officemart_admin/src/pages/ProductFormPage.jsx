import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ProductForm from '../components/ProductForm.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getErrorMessage } from '../utils/apiError.js';

// Trang thêm (/products/new) và sửa (/products/:id/edit).
export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [product, setProduct] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | error | ready
  const [loadError, setLoadError] = useState({ message: '', notFound: false });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');
    const requests = [api.get('/categories')];
    if (isEdit) requests.push(api.get(`/products/${id}`));

    Promise.all(requests)
      .then(([catRes, productRes]) => {
        if (cancelled) return;
        setCategories(catRes.data);
        setProduct(productRes ? productRes.data : null);
        setStatus('ready');
      })
      .catch((err) => {
        if (cancelled) return;
        const notFound = err?.response?.status === 404;
        setLoadError({
          message: notFound ? 'Không tìm thấy sản phẩm' : getErrorMessage(err),
          notFound,
        });
        setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, [id, isEdit, reloadKey]);

  const handleSubmit = async (payload) => {
    if (isEdit) {
      await api.put(`/products/${id}`, payload);
      showToast('Đã cập nhật sản phẩm');
    } else {
      await api.post('/products', payload);
      showToast('Đã thêm sản phẩm');
    }
    navigate('/products');
  };

  return (
    <>
      <div className="content-header">
        <h2 className="page-title">{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h2>
      </div>

      {status === 'loading' && (
        <div className="state-box" role="status" data-testid="loading">
          <span className="spinner" aria-hidden="true" /> Đang tải...
        </div>
      )}

      {status === 'error' && (
        <div className="state-box state-error" role="alert">
          <p data-testid="error-message">{loadError.message}</p>
          {loadError.notFound ? (
            <button type="button" className="btn btn-edit" onClick={() => navigate('/products')}>
              Về danh sách
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              data-testid="retry-button"
              onClick={() => setReloadKey((k) => k + 1)}
            >
              Thử lại
            </button>
          )}
        </div>
      )}

      {status === 'ready' && (
        <div className="form-card">
          <ProductForm
            initialValues={
              product && {
                name: product.name,
                sku: product.sku,
                category: product.category,
                price: String(product.price),
                stock: String(product.stock),
                status: product.status,
              }
            }
            categories={categories}
            onSubmit={handleSubmit}
          />
        </div>
      )}
    </>
  );
}
