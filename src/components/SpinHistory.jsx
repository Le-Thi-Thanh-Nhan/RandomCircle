import React from 'react';

export default function SpinHistory({ history, onClearHistory }) {
  return (
    <section className="panel history-panel">
      <div className="panel-header">
        <div>
          <h2>Lịch sử quay ({history.length})</h2>
          <p className="panel-subtitle">Các kết quả gần nhất</p>
        </div>
        {history.length > 0 && (
          <button type="button" className="btn btn-ghost btn-xs" onClick={onClearHistory}>
            Xóa lịch sử
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <p className="empty-list">Chưa có lượt quay nào.</p>
      ) : (
        <ol className="history-list">
          {history.map((entry, idx) => (
            <li key={entry.id} className="history-item">
              <span className="history-rank">#{history.length - idx}</span>
              <span className="history-name">{entry.name}</span>
              <span className="history-time">{entry.time}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
