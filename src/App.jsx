import React, { useEffect, useState } from 'react';
import WheelCanvas from './components/WheelCanvas';
import NameManager from './components/NameManager';
import WinnerModal from './components/WinnerModal';
import SpinHistory from './components/SpinHistory';
import { DEFAULT_NAMES } from './constants/wheelPalette';
import { playWinSound } from './utils/sound';

const STORAGE_KEYS = {
  NAMES: 'randomcircle_names_v1',
  HISTORY: 'randomcircle_history_v1',
  SOUND: 'randomcircle_sound_v1',
};

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [names, setNames] = useState(() => loadFromStorage(STORAGE_KEYS.NAMES, DEFAULT_NAMES));
  const [history, setHistory] = useState(() => loadFromStorage(STORAGE_KEYS.HISTORY, []));
  const [soundEnabled, setSoundEnabled] = useState(() =>
    loadFromStorage(STORAGE_KEYS.SOUND, true)
  );
  const [spinDurationMs, setSpinDurationMs] = useState(5000);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.NAMES, JSON.stringify(names));
    } catch {
      // Ignore storage quota errors
    }
  }, [names]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SOUND, JSON.stringify(soundEnabled));
    } catch {
      // Ignore storage quota errors
    }
  }, [soundEnabled]);

  const handleAddName = (name) => {
    setNames((prev) => [...prev, name]);
  };

  const handleBulkAdd = (newNames) => {
    setNames((prev) => [...prev, ...newNames]);
  };

  const handleRemoveName = (indexToRemove) => {
    setNames((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleShuffle = () => {
    setNames((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
  };

  const handleSort = () => {
    setNames((prev) => [...prev].sort((a, b) => a.localeCompare(b, 'vi')));
  };

  const handleResetDefaults = () => {
    setNames(DEFAULT_NAMES);
  };

  const handleClearAll = () => {
    setNames([]);
  };

  const handleSpinStart = () => {
    setWinner(null);
    setIsSpinning(true);
  };

  const handleSpinEnd = (index, name) => {
    setIsSpinning(false);
    if (index < 0 || !name) return;

    if (soundEnabled) {
      playWinSound();
    }

    setWinner({ index, name });
    const now = new Date();
    const time = now.toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    setHistory((prev) => [{ id: `${now.getTime()}-${index}`, name, time }, ...prev].slice(0, 30));
  };

  const handleRemoveWinnerFromWheel = (indexToRemove) => {
    handleRemoveName(indexToRemove);
    setWinner(null);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">
          <span className="brand-logo" aria-hidden="true">
            ◎
          </span>
          <div>
            <h1>RandomCircle</h1>
            <p className="brand-tagline">Vòng quay chọn tên ngẫu nhiên</p>
          </div>
        </div>

        <div className="header-controls">
          <label className="control-pill">
            <span>Thời gian quay:</span>
            <select
              value={spinDurationMs}
              onChange={(e) => setSpinDurationMs(Number(e.target.value))}
              disabled={isSpinning}
              aria-label="Thời gian quay"
            >
              <option value={3000}>Nhanh (3s)</option>
              <option value={5000}>Chuẩn (5s)</option>
              <option value={8000}>Kịch tính (8s)</option>
            </select>
          </label>

          <button
            type="button"
            className={`btn btn-ghost btn-sm ${soundEnabled ? 'is-active' : ''}`}
            onClick={() => setSoundEnabled((prev) => !prev)}
            aria-pressed={soundEnabled}
          >
            {soundEnabled ? '🔊 Âm thanh: Bật' : '🔇 Âm thanh: Tắt'}
          </button>
        </div>
      </header>

      <main className="main-grid">
        <section className="wheel-column">
          <WheelCanvas
            names={names}
            isSpinning={isSpinning}
            spinDurationMs={spinDurationMs}
            soundEnabled={soundEnabled}
            onSpinStart={handleSpinStart}
            onSpinEnd={handleSpinEnd}
          />
        </section>

        <aside className="sidebar-column">
          <NameManager
            names={names}
            isSpinning={isSpinning}
            onAddName={handleAddName}
            onBulkAdd={handleBulkAdd}
            onRemoveName={handleRemoveName}
            onShuffle={handleShuffle}
            onSort={handleSort}
            onResetDefaults={handleResetDefaults}
            onClearAll={handleClearAll}
          />

          <SpinHistory history={history} onClearHistory={() => setHistory([])} />
        </aside>
      </main>

      <WinnerModal
        winner={winner}
        onClose={() => setWinner(null)}
        onRemoveWinner={handleRemoveWinnerFromWheel}
      />
    </div>
  );
}
