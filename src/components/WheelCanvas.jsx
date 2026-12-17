import React, { useEffect, useRef, useState, useCallback } from 'react';
import { getSliceColor } from '../constants/wheelPalette';
import {
  computeTargetRotation,
  easeOutQuint,
  getSliceIndexAtPointer,
  pickRandomIndex,
} from '../utils/wheelMath';
import { playTickSound } from '../utils/sound';

const TWO_PI = Math.PI * 2;

function truncateLabel(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}…`;
}

export default function WheelCanvas({
  names,
  isSpinning,
  spinDurationMs,
  soundEnabled,
  onSpinStart,
  onSpinEnd,
}) {
  const canvasRef = useRef(null);
  const rotationRef = useRef(0);
  const animFrameRef = useRef(null);
  const lastSliceRef = useRef(-1);
  const [pointerTick, setPointerTick] = useState(false);

  const drawWheel = useCallback(
    (rotation) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const displaySize = canvas.clientWidth;
      if (displaySize === 0) return;

      const targetPixelSize = Math.round(displaySize * dpr);
      if (canvas.width !== targetPixelSize || canvas.height !== targetPixelSize) {
        canvas.width = targetPixelSize;
        canvas.height = targetPixelSize;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      const cx = displaySize / 2;
      const cy = displaySize / 2;
      const outerRadius = displaySize / 2 - 8;
      const rimWidth = Math.max(12, displaySize * 0.032);
      const wheelRadius = outerRadius - rimWidth;

      ctx.clearRect(0, 0, displaySize, displaySize);

      // Outer shadow & dark metallic rim
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, outerRadius, 0, TWO_PI);
      ctx.fillStyle = '#1e293b';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
      ctx.fill();
      ctx.restore();

      // Rim border ring
      ctx.beginPath();
      ctx.arc(cx, cy, outerRadius - 1, 0, TWO_PI);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 2;
      ctx.stroke();

      const count = names.length;

      if (count === 0) {
        // Empty state wheel
        ctx.beginPath();
        ctx.arc(cx, cy, wheelRadius, 0, TWO_PI);
        ctx.fillStyle = '#334155';
        ctx.fill();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '600 16px "Be Vietnam Pro", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Hãy thêm tên để quay', cx, cy);
      } else {
        const sliceAngle = TWO_PI / count;

        for (let i = 0; i < count; i++) {
          const startAngle = rotation + i * sliceAngle;
          const endAngle = startAngle + sliceAngle;
          const { bg, text } = getSliceColor(i);

          // Draw slice
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.arc(cx, cy, wheelRadius, startAngle, endAngle);
          ctx.closePath();
          ctx.fillStyle = bg;
          ctx.fill();

          // Subtle separator line
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)';
          ctx.lineWidth = count > 24 ? 1 : 2;
          ctx.stroke();

          // Draw label along the slice bisector
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(startAngle + sliceAngle / 2);

          const fontSize = Math.max(
            10,
            Math.min(18, Math.floor((wheelRadius * 0.9) / Math.max(count * 0.55, 6)))
          );
          ctx.font = `700 ${fontSize}px "Be Vietnam Pro", sans-serif`;
          ctx.fillStyle = text;
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';

          const hubRadius = Math.max(28, wheelRadius * 0.14);
          const maxTextWidth = wheelRadius - hubRadius - 24;
          const label = truncateLabel(ctx, names[i], maxTextWidth);

          ctx.fillText(label, wheelRadius - 16, 0);
          ctx.restore();
        }
      }

      // Decorative rim dots
      const dotCount = Math.max(12, Math.min(36, count > 0 ? count * 2 : 16));
      for (let i = 0; i < dotCount; i++) {
        const angle = rotation + (i * TWO_PI) / dotCount;
        const dotR = outerRadius - rimWidth / 2;
        const dx = cx + Math.cos(angle) * dotR;
        const dy = cy + Math.sin(angle) * dotR;

        ctx.beginPath();
        ctx.arc(dx, dy, 3, 0, TWO_PI);
        ctx.fillStyle = i % 2 === 0 ? '#fde047' : 'rgba(255, 255, 255, 0.45)';
        ctx.fill();
      }

      // Center hub
      const hubRadius = Math.max(28, wheelRadius * 0.14);
      ctx.beginPath();
      ctx.arc(cx, cy, hubRadius, 0, TWO_PI);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#f8fafc';
      ctx.stroke();

      ctx.restore();
    },
    [names]
  );

  // Redraw when names change or on window resize
  useEffect(() => {
    drawWheel(rotationRef.current);

    const handleResize = () => drawWheel(rotationRef.current);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [drawWheel]);

  // Cancel animation on unmount
  useEffect(() => {
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  const handleSpin = () => {
    if (isSpinning || names.length < 2) return;

    const targetIndex = pickRandomIndex(names.length);
    const startRotation = rotationRef.current;
    const extraSpins = 6 + Math.floor(Math.random() * 3);
    const targetRotation = computeTargetRotation(
      startRotation,
      targetIndex,
      names.length,
      extraSpins
    );

    lastSliceRef.current = getSliceIndexAtPointer(startRotation, names.length);
    onSpinStart();

    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / spinDurationMs, 1);
      const eased = easeOutQuint(progress);
      const currentRotation = startRotation + (targetRotation - startRotation) * eased;

      rotationRef.current = currentRotation;
      drawWheel(currentRotation);

      const currentSlice = getSliceIndexAtPointer(currentRotation, names.length);
      if (currentSlice !== lastSliceRef.current) {
        lastSliceRef.current = currentSlice;
        if (soundEnabled) {
          playTickSound();
        }
        setPointerTick(true);
        setTimeout(() => setPointerTick(false), 75);
      }

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        const finalIndex = getSliceIndexAtPointer(currentRotation, names.length);
        onSpinEnd(finalIndex, names[finalIndex]);
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);
  };

  const canSpin = !isSpinning && names.length >= 2;

  return (
    <div className="wheel-stage">
      <div className={`wheel-pointer ${pointerTick ? 'tick' : ''}`} aria-hidden="true">
        <svg width="38" height="44" viewBox="0 0 38 44" fill="none">
          <path
            d="M19 42L4 12C1.5 6.5 5.5 0 11.5 0H26.5C32.5 0 36.5 6.5 34 12L19 42Z"
            fill="#FACC15"
            stroke="#0F172A"
            strokeWidth="3"
          />
          <circle cx="19" cy="12" r="4.5" fill="#0F172A" />
        </svg>
      </div>

      <div className="wheel-canvas-wrap">
        <canvas ref={canvasRef} className="wheel-canvas" />
        <button
          type="button"
          className="wheel-center-btn"
          onClick={handleSpin}
          disabled={!canSpin}
          title={
            names.length < 2
              ? 'Cần ít nhất 2 tên để quay'
              : isSpinning
                ? 'Đang quay...'
                : 'Bấm để quay'
          }
        >
          {isSpinning ? '...' : 'QUAY'}
        </button>
      </div>

      <div className="wheel-actions">
        <button
          type="button"
          className="btn btn-primary btn-spin"
          onClick={handleSpin}
          disabled={!canSpin}
        >
          {isSpinning ? 'Đang quay vòng...' : 'Quay Ngẫu Nhiên'}
        </button>
        {names.length < 2 && (
          <p className="wheel-hint">Nhập ít nhất 2 tên ở danh sách bên cạnh để bắt đầu quay.</p>
        )}
      </div>
    </div>
  );
}
