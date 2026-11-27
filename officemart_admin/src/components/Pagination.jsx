// Phân trang (Mục 4.3.2): "2 / 12", nút trước bị khoá ở trang 1, nút sau bị khoá ở trang cuối.
export default function Pagination({ page, totalPages, onChange }) {
  return (
    <nav className="pagination" aria-label="Phân trang">
      <button
        type="button"
        className="btn btn-edit"
        data-testid="page-prev"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Trước
      </button>
      <span className="page-current" data-testid="page-current" aria-live="polite">
        {page} / {totalPages}
      </span>
      <button
        type="button"
        className="btn btn-edit"
        data-testid="page-next"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Sau
      </button>
    </nav>
  );
}
