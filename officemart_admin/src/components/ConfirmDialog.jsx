import { useEffect, useRef } from 'react';

// Hộp xác nhận tự làm (không dùng window.confirm / alert).
export default function ConfirmDialog({ message, busy = false, onConfirm, onCancel }) {
  const noRef = useRef(null);

  useEffect(() => {
    noRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [busy, onCancel]);

  return (
    <div className="dialog-overlay" onClick={() => !busy && onCancel()}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        data-testid="confirm-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="confirm-title" className="dialog-title">Xác nhận xoá</h3>
        <p className="dialog-message">{message}</p>
        <div className="dialog-actions">
          <button
            type="button"
            ref={noRef}
            className="btn btn-edit"
            data-testid="confirm-no"
            onClick={onCancel}
            disabled={busy}
          >
            Huỷ
          </button>
          <button
            type="button"
            className="btn btn-danger"
            data-testid="confirm-yes"
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? 'Đang xoá...' : 'Xoá'}
          </button>
        </div>
      </div>
    </div>
  );
}
