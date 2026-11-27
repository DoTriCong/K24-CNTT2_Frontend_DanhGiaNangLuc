import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FIELD_ORDER, toPayload, validateProduct } from '../utils/validateProduct.js';
import { getErrorMessage } from '../utils/apiError.js';

const EMPTY = { name: '', sku: '', category: '', price: '', stock: '', status: 'active' };
export default function ProductForm({ initialValues, categories, onSubmit }) {
  const navigate = useNavigate();
  const [values, setValues] = useState({ ...EMPTY, ...initialValues });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false); // chặn bấm liên tiếp trước khi React kịp khoá nút

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const found = validateProduct(values);
    setErrors(found);
    setFormError('');
    const firstInvalid = FIELD_ORDER.find((f) => found[f]);
    if (firstInvalid) {
      document.getElementById(`field-${firstInvalid}`)?.focus();
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      await onSubmit(toPayload(values));
    } catch (err) {
      const status = err?.response?.status;
      const data = err?.response?.data;
      const message = getErrorMessage(err);
      if (status === 404) {
        setFormError('Không tìm thấy sản phẩm');
      } else if (data?.field && FIELD_ORDER.includes(data.field)) {
        setErrors({ [data.field]: message }); // 409 trùng SKU, 400 do server; giữ nguyên dữ liệu đã nhập
      } else {
        setFormError(message);
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  const renderError = (name) =>
    errors[name] ? (
      <p className="field-error" id={`error-${name}`} data-testid={`field-error-${name}`} role="alert">
        {errors[name]}
      </p>
    ) : null;

  const fieldProps = (name) => ({
    id: `field-${name}`,
    name,
    value: values[name],
    onChange: handleChange,
    'data-testid': `input-${name}`,
    'aria-invalid': errors[name] ? 'true' : 'false',
    'aria-describedby': errors[name] ? `error-${name}` : undefined,
    disabled: submitting,
  });

  return (
    <form className="product-form" data-testid="product-form" onSubmit={handleSubmit} noValidate>
      {formError && (
        <div className="alert alert-error" role="alert" data-testid="error-message">
          {formError}
        </div>
      )}

      <div className="form-field">
        <label htmlFor="field-name">Tên sản phẩm</label>
        <input type="text" {...fieldProps('name')} />
        {renderError('name')}
      </div>

      <div className="form-field">
        <label htmlFor="field-sku">SKU</label>
        <input type="text" placeholder="ABC-1234" {...fieldProps('sku')} />
        {renderError('sku')}
      </div>

      <div className="form-field">
        <label htmlFor="field-category">Danh mục</label>
        <select {...fieldProps('category')}>
          <option value="">Chọn danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        {renderError('category')}
      </div>

      <div className="form-row">
        <div className="form-field">
          <label htmlFor="field-price">Giá (₫)</label>
          <input type="number" min="0" step="any" inputMode="decimal" {...fieldProps('price')} />
          {renderError('price')}
        </div>

        <div className="form-field">
          <label htmlFor="field-stock">Tồn kho</label>
          <input type="number" step="1" inputMode="numeric" {...fieldProps('stock')} />
          {renderError('stock')}
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="field-status">Trạng thái</label>
        <select {...fieldProps('status')}>
          <option value="active">Đang bán</option>
          <option value="inactive">Ngừng bán</option>
        </select>
        {renderError('status')}
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn-edit" onClick={() => navigate('/products')} disabled={submitting}>
          Huỷ
        </button>
        <button type="submit" className="btn btn-primary" data-testid="submit-button" disabled={submitting}>
          {submitting ? 'Đang lưu...' : 'Lưu'}
        </button>
      </div>
    </form>
  );
}
