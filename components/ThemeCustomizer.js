'use client';

import { useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'vibebuzz-accent';
const DEFAULT_HEX = '#ec4899';

const PRESETS = [
  { id: 'buzz', name: 'Buzz', hex: '#ec4899' },
  { id: 'ocean', name: 'Ocean', hex: '#0ea5e9' },
  { id: 'sunset', name: 'Sunset', hex: '#f97316' },
  { id: 'forest', name: 'Forest', hex: '#22c55e' },
  { id: 'royal', name: 'Royal', hex: '#8b5cf6' },
  { id: 'gold', name: 'Gold', hex: '#eab308' }
];

function normalizeHex(value) {
  const match = String(value || '').trim().match(/^#?([0-9a-f]{6})$/i);
  return match ? '#' + match[1].toLowerCase() : null;
}

function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
  } catch {
    return null;
  }
}

function applyAccent(hex) {
  if (!hex) {
    document.documentElement.style.removeProperty('--pink');
    return;
  }
  document.documentElement.style.setProperty('--pink', hex);
}

function saveAccent(hex, name) {
  try {
    if (!hex) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, JSON.stringify({ hex, name }));
  } catch {
    /* Storage can be unavailable in private previews. */
  }
}

export default function ThemeCustomizer() {
  const [open, setOpen] = useState(false);
  const [currentHex, setCurrentHex] = useState(DEFAULT_HEX);
  const [savedName, setSavedName] = useState(null);
  const [status, setStatus] = useState('Default palette');
  const panelRef = useRef(null);
  const fabRef = useRef(null);
  const colorRef = useRef(null);

  useEffect(() => {
    const saved = readSaved();
    const hex = saved && normalizeHex(saved.hex) ? normalizeHex(saved.hex) : null;

    if (hex) {
      applyAccent(hex);
      setCurrentHex(hex);
      setSavedName(typeof saved.name === 'string' ? saved.name : null);
      setStatus((saved.name || 'Custom') + ' saved');
    }
  }, []);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = event => {
      if (event.key === 'Escape') setOpen(false);
    };

    const onPointerDown = event => {
      if (panelRef.current?.contains(event.target) || fabRef.current?.contains(event.target)) return;
      setOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);

    const focusTimer = setTimeout(() => {
      const active = panelRef.current?.querySelector('.theme-swatch.is-active');
      (active || colorRef.current)?.focus({ preventScroll: true });
    }, 40);

    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  function choose(hex, name, message) {
    const normalized = normalizeHex(hex);
    if (!normalized) return;

    applyAccent(normalized);
    saveAccent(normalized, name || 'Custom');
    setCurrentHex(normalized);
    setSavedName(name || 'Custom');
    setStatus(message || (name || 'Custom') + ' applied');
  }

  function reset() {
    applyAccent(null);
    saveAccent(null);
    setCurrentHex(DEFAULT_HEX);
    setSavedName(null);
    setStatus('Default palette restored');
  }

  return (
    <>
      <button
        type="button"
        className="theme-fab"
        id="themeFab"
        ref={fabRef}
        title="Change accent color"
        aria-label="Change accent color"
        aria-expanded={open}
        aria-controls="themePanel"
        onClick={() => setOpen(value => !value)}
        style={{ '--fab-accent': currentHex }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3a9 9 0 1 0 0 18h1.2a2.3 2.3 0 0 0 0-4.6H12a1.9 1.9 0 0 1 0-3.8h3.6A5.4 5.4 0 0 0 21 7.2 5.2 5.2 0 0 0 15.8 3H12Z" />
          <circle cx="7.5" cy="8" r=".7" />
          <circle cx="10.5" cy="5.8" r=".7" />
          <circle cx="14.5" cy="6" r=".7" />
          <circle cx="7.8" cy="12.2" r=".7" />
        </svg>
        <span className="theme-fab-dot" aria-hidden="true" />
      </button>

      <div
        className={'theme-panel' + (open ? ' is-open' : '')}
        id="themePanel"
        ref={panelRef}
        hidden={!open}
      >
        <div className="theme-panel-head">
          <div>
            <p className="eyebrow">MAKE IT YOURS</p>
            <h2>Pick your accent</h2>
          </div>
          <button
            type="button"
            className="theme-close"
            id="themeClose"
            aria-label="Close accent picker"
            onClick={() => setOpen(false)}
          >
            ✕
          </button>
        </div>

        <p className="theme-hint">Choose a suggestion or pick any color. Your choice is saved on this device.</p>

        <div className="theme-preview" aria-hidden="true">
          <span className="tag tag-pink">Music</span>
          <span className="theme-preview-link">Read the story →</span>
          <span className="theme-preview-btn">Subscribe</span>
        </div>

        <p className="theme-label">Suggestions</p>
        <div className="theme-swatches" role="group" aria-label="Suggested accent colors">
          {PRESETS.map(preset => {
            const active = preset.hex === currentHex;
            return (
              <button
                type="button"
                className={'theme-swatch' + (active ? ' is-active' : '')}
                key={preset.id}
                data-hex={preset.hex}
                data-name={preset.name}
                aria-label={preset.name + ' accent'}
                aria-pressed={active}
                style={{ '--swatch': preset.hex }}
                onClick={() => choose(preset.hex, preset.name, preset.name + ' applied')}
              >
                <span className="theme-swatch-dot" />
                <span>{preset.name}</span>
              </button>
            );
          })}
        </div>

        <label className="theme-custom" htmlFor="themeColor">
          <span>Custom color</span>
          <span className="theme-custom-control">
            <input
              type="color"
              id="themeColor"
              ref={colorRef}
              value={currentHex}
              aria-label="Pick a custom accent color"
              onChange={event => choose(event.target.value, 'Custom', 'Custom color applied')}
            />
            <output id="themeValue" htmlFor="themeColor">{currentHex.toUpperCase()}</output>
          </span>
        </label>

        <div className="theme-panel-foot">
          <span id="themeStatus" role="status" aria-live="polite">
            {savedName && status === 'Default palette' ? savedName + ' saved' : status}
          </span>
          <button type="button" id="themeReset" onClick={reset}>Reset</button>
        </div>
      </div>
    </>
  );
}
