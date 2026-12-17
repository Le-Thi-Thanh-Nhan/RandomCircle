import React, { useMemo } from 'react';
import { WHEEL_PALETTE } from '../constants/wheelPalette';

export default function WinnerModal({ winner, onClose, onRemoveWinner }) {
  const confettiPieces = useMemo(() => {
    return Array.from({ length: 28 }, (_, i) => ({
      id: i,
      left: `${(i * 3.7 + (i % 5) * 2) % 100}%`,
      delay: `${(i % 7) * 0.08}s`,
      duration: `${1.8 + (i % 4) * 0.35}s`,
      color: WHEEL_PALETTE[i % WHEEL_PALETTE.length].bg,
      size: 7 + (i % 5) * 2,
    }));
  }, [winner]);

  if (!winner) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="winner-title">
      <div className="confetti-layer" aria-hidden="true">
        {confettiPieces.map((piece) => (
          <span
            key={piece.id}
            className="confetti-piece"
            style={{
              left: piece.left,
              animationDelay: piece.delay,
              animationDuration: piece.duration,
              backgroundColor: piece.color,
              width: `${piece.size}px`,
              height: `${piece.size * 0.6}px`,
            }}
          />
        ))}
      </div>

      <div className="modal-card">
        <span className="winner-badge">Kết quả vòng quay</span>
        <h2 id="winner-title" className="winner-name">
          {winner.name}
        </h2>
        <p className="winner-subtitle">Xin chúc mừng! Tên này đã được chọn ngẫu nhiên.</p>

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => onRemoveWinner(winner.index)}
          >
            Xóa tên khỏi vòng quay
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Giữ lại &amp; Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
