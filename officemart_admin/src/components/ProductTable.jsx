import { useNavigate } from 'react-router-dom';
import { formatPrice, getCategoryName, getStatusText } from '../utils/format.js';

// Bảng sản phẩm (Mục 4.1). Trên điện thoại, mỗi dòng hiển thị thành một thẻ (xem App.css).
export default function ProductTable({ products, categories = [], onDelete }) {
  const navigate = useNavigate();

  return (
    <div className="table-container">
      <table className="product-table">
        <thead>
          <tr>
            <th>Tên</th>
            <th>SKU</th>
            <th>Danh mục</th>
            <th>Giá</th>
            <th>Tồn kho</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => (
            <tr key={product.id} data-testid="product-row">
              <td data-label="Tên" className="cell-name">{product.name}</td>
              <td data-label="SKU">{product.sku}</td>
              <td data-label="Danh mục">{getCategoryName(product.category, categories)}</td>
              <td data-label="Giá">{formatPrice(product.price)}</td>
              <td data-label="Tồn kho" className={product.stock === 0 ? 'stock-out' : ''}>
                {product.stock === 0 ? 'Hết hàng' : product.stock}
              </td>
              <td data-label="Trạng thái">
                <span
                  className={`status-badge ${product.status === 'active' ? 'status-active' : 'status-inactive'}`}
                  data-testid="product-status"
                >
                  {getStatusText(product.status)}
                </span>
              </td>
              <td data-label="Thao tác">
                <div className="action-buttons">
                  <button
                    type="button"
                    className="btn btn-edit"
                    data-testid="edit-button"
                    onClick={() => navigate(`/products/${product.id}/edit`)}
                  >
                    Sửa
                  </button>
                  <button
                    type="button"
                    className="btn btn-delete"
                    data-testid="delete-button"
                    onClick={() => onDelete?.(product)}
                  >
                    Xoá
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
