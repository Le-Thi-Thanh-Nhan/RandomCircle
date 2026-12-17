import React, { useState } from 'react';
import { getSliceColor } from '../constants/wheelPalette';

export default function NameManager({
  names,
  isSpinning,
  onAddName,
  onBulkAdd,
  onRemoveName,
  onShuffle,
  onSort,
  onResetDefaults,
  onClearAll,
}) {
  const [singleInput, setSingleInput] = useState('');
  const [showBulk, setShowBulk] = useState(false);
  const [bulkInput, setBulkInput] = useState('');

  const handleSingleSubmit = (e) => {
    e.preventDefault();
    const trimmed = singleInput.trim();
    if (!trimmed) return;
    onAddName(trimmed);
    setSingleInput('');
  };

  const handleBulkSubmit = (e) => {
    e.preventDefault();
    const parsed = bulkInput
      .split(/[\n,]+/)
      .map((item) => item.trim())
      .filter(Boolean);
    if (parsed.length === 0) return;
    onBulkAdd(parsed);
    setBulkInput('');
    setShowBulk(false);
  };

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Danh sách tên ({names.length})</h2>
          <p className="panel-subtitle">Mỗi tên tương ứng một ô trên vòng quay</p>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => setShowBulk((prev) => !prev)}
          disabled={isSpinning}
        >
          {showBulk ? 'Đóng nhập nhanh' : '+ Nhập nhiều'}
        </button>
      </div>

      <form className="add-form" onSubmit={handleSingleSubmit}>
        <input
          type="text"
          className="input"
          placeholder="Nhập tên mới (ví dụ: Minh Anh)..."
          value={singleInput}
          onChange={(e) => setSingleInput(e.target.value)}
          disabled={isSpinning}
          maxLength={60}
        />
        <button
          type="submit"
          className="btn btn-accent"
          disabled={isSpinning || !singleInput.trim()}
        >
          Thêm
        </button>
      </form>

      {showBulk && (
        <form className="bulk-box" onSubmit={handleBulkSubmit}>
          <label className="bulk-label" htmlFor="bulk-names">
            Dán danh sách tên (mỗi dòng một tên hoặc cách nhau bằng dấu phẩy):
          </label>
          <textarea
            id="bulk-names"
            className="textarea"
            rows={4}
            placeholder={'An\nBình\nChâu\nDũng'}
            value={bulkInput}
            onChange={(e) => setBulkInput(e.target.value)}
            disabled={isSpinning}
          />
          <div className="bulk-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setShowBulk(false)}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="btn btn-accent btn-sm"
              disabled={isSpinning || !bulkInput.trim()}
            >
              Thêm tất cả
            </button>
          </div>
        </form>
      )}

      <div className="toolbar">
        <button
          type="button"
          className="btn btn-ghost btn-xs"
          onClick={onShuffle}
          disabled={isSpinning || names.length < 2}
          title="Xáo trộn thứ tự ngẫu nhiên"
        >
          Trộn vị trí
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-xs"
          onClick={onSort}
          disabled={isSpinning || names.length < 2}
          title="Sắp xếp theo bảng chữ cái"
        >
          Sắp xếp A-Z
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-xs"
          onClick={onResetDefaults}
          disabled={isSpinning}
          title="Khôi phục danh sách mẫu"
        >
          Dữ liệu mẫu
        </button>
        <button
          type="button"
          className="btn btn-danger-ghost btn-xs"
          onClick={onClearAll}
          disabled={isSpinning || names.length === 0}
        >
          Xóa hết
        </button>
      </div>

      <ul className="name-list">
        {names.length === 0 ? (
          <li className="empty-list">Chưa có tên nào. Hãy thêm tên ở phía trên.</li>
        ) : (
          names.map((name, index) => {
            const { bg } = getSliceColor(index);
            return (
              <li key={`${name}-${index}`} className="name-item">
                <span className="color-dot" style={{ backgroundColor: bg }} aria-hidden="true" />
                <span className="name-text" title={name}>
                  {name}
                </span>
                <button
                  type="button"
                  className="icon-remove"
                  onClick={() => onRemoveName(index)}
                  disabled={isSpinning}
                  aria-label={`Xóa ${name}`}
                  title="Xóa tên này"
                >
                  ×
                </button>
              </li>
            );
          })
        )}
      </ul>
    </section>
  );
}
