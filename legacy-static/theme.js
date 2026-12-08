(function () {
  const STORAGE_KEY = 'vibebuzz-accent';

  const PRESETS = [
    { id: 'buzz', name: 'Buzz', hex: '#ec4899' },
    { id: 'ocean', name: 'Ocean', hex: '#0ea5e9' },
    { id: 'sunset', name: 'Sunset', hex: '#f97316' },
    { id: 'forest', name: 'Forest', hex: '#22c55e' },
    { id: 'royal', name: 'Royal', hex: '#8b5cf6' },
    { id: 'gold', name: 'Gold', hex: '#eab308' }
  ];

  function readSaved() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    } catch {
      return null;
    }
  }

  function save(hex, name) {
    try {
      if (!hex) localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, JSON.stringify({ hex, name }));
    } catch {
      /* Storage can be unavailable in private previews. */
    }
  }

  function normalizeHex(value) {
    const match = String(value || '').trim().match(/^#?([0-9a-f]{6})$/i);
    return match ? '#' + match[1].toLowerCase() : null;
  }

  function applyAccent(hex) {
    if (!hex) {
      document.documentElement.style.removeProperty('--pink');
      return;
    }
    document.documentElement.style.setProperty('--pink', hex);
  }

  const saved = readSaved();
  const savedHex = saved && normalizeHex(saved.hex) ? normalizeHex(saved.hex) : null;
  const savedName = savedHex && typeof saved.name === 'string' ? saved.name : null;
  if (savedHex) applyAccent(savedHex);

  const fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'theme-fab';
  fab.id = 'themeFab';
  fab.title = 'Change accent color';
  fab.setAttribute('aria-label', 'Change accent color');
  fab.setAttribute('aria-expanded', 'false');
  fab.setAttribute('aria-controls', 'themePanel');
  fab.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3a9 9 0 1 0 0 18h1.2a2.3 2.3 0 0 0 0-4.6H12a1.9 1.9 0 0 1 0-3.8h3.6A5.4 5.4 0 0 0 21 7.2 5.2 5.2 0 0 0 15.8 3H12Z"/>
      <circle cx="7.5" cy="8" r=".7"/>
      <circle cx="10.5" cy="5.8" r=".7"/>
      <circle cx="14.5" cy="6" r=".7"/>
      <circle cx="7.8" cy="12.2" r=".7"/>
    </svg>
    <span class="theme-fab-dot" aria-hidden="true"></span>`;

  const panel = document.createElement('div');
  panel.className = 'theme-panel';
  panel.id = 'themePanel';
  panel.hidden = true;
  panel.innerHTML = `
    <div class="theme-panel-head">
      <div>
        <p class="eyebrow">MAKE IT YOURS</p>
        <h2>Pick your accent</h2>
      </div>
      <button type="button" class="theme-close" id="themeClose" aria-label="Close accent picker">✕</button>
    </div>
    <p class="theme-hint">Choose a suggestion or pick any color. Your choice is saved on this device.</p>
    <div class="theme-preview" aria-hidden="true">
      <span class="tag tag-pink">Music</span>
      <span class="theme-preview-link">Read the story →</span>
      <span class="theme-preview-btn">Subscribe</span>
    </div>
    <p class="theme-label">Suggestions</p>
    <div class="theme-swatches" role="group" aria-label="Suggested accent colors">
      ${PRESETS.map(preset => `
        <button type="button" class="theme-swatch" data-hex="${preset.hex}" data-name="${preset.name}" aria-label="${preset.name} accent" aria-pressed="false" style="--swatch:${preset.hex}">
          <span class="theme-swatch-dot"></span>
          <span>${preset.name}</span>
        </button>`).join('')}
    </div>
    <label class="theme-custom" for="themeColor">
      <span>Custom color</span>
      <span class="theme-custom-control">
        <input type="color" id="themeColor" value="${savedHex || '#ec4899'}" aria-label="Pick a custom accent color" />
        <output id="themeValue" for="themeColor">${(savedHex || '#ec4899').toUpperCase()}</output>
      </span>
    </label>
    <div class="theme-panel-foot">
      <span id="themeStatus" role="status" aria-live="polite">${savedName ? savedName + ' saved' : 'Default palette'}</span>
      <button type="button" id="themeReset">Reset</button>
    </div>`;

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  const swatches = [...panel.querySelectorAll('.theme-swatch')];
  const colorInput = panel.querySelector('#themeColor');
  const valueOutput = panel.querySelector('#themeValue');
  const status = panel.querySelector('#themeStatus');
  const close = panel.querySelector('#themeClose');
  const reset = panel.querySelector('#themeReset');
  let currentHex = savedHex || '#ec4899';
  let lastFocused = null;
  let closeTimer;

  function syncUI(hex, name, message) {
    currentHex = hex || '#ec4899';
    colorInput.value = currentHex;
    valueOutput.textContent = currentHex.toUpperCase();
    fab.style.setProperty('--fab-accent', currentHex);

    swatches.forEach(button => {
      const active = normalizeHex(button.dataset.hex) === normalizeHex(currentHex);
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    status.textContent = message || (name ? name + ' saved' : 'Custom color saved');
  }

  function choose(hex, name, message) {
    const normalized = normalizeHex(hex);
    if (!normalized) return;
    applyAccent(normalized);
    save(normalized, name || 'Custom');
    syncUI(normalized, name, message);
  }

  function openPanel() {
    clearTimeout(closeTimer);
    lastFocused = document.activeElement;
    panel.hidden = false;
    fab.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => panel.classList.add('is-open'));
    const active = panel.querySelector('.theme-swatch.is-active') || colorInput;
    setTimeout(() => active.focus({ preventScroll: true }), 30);
  }

  function closePanel() {
    panel.classList.remove('is-open');
    fab.setAttribute('aria-expanded', 'false');
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      panel.hidden = true;
      if (lastFocused && lastFocused.focus) lastFocused.focus({ preventScroll: true });
    }, 140);
  }

  fab.addEventListener('click', () => {
    if (panel.hidden) openPanel();
    else closePanel();
  });

  close.addEventListener('click', closePanel);

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) closePanel();
  });

  document.addEventListener('click', event => {
    if (panel.hidden) return;
    if (panel.contains(event.target) || fab.contains(event.target)) return;
    closePanel();
  });

  swatches.forEach(button => {
    button.addEventListener('click', () => {
      choose(button.dataset.hex, button.dataset.name, button.dataset.name + ' applied');
    });
  });

  colorInput.addEventListener('input', () => {
    choose(colorInput.value, 'Custom', 'Custom color applied');
  });

  reset.addEventListener('click', () => {
    applyAccent(null);
    save(null);
    syncUI('#ec4899', null, 'Default palette restored');
    colorInput.value = '#ec4899';
    valueOutput.textContent = '#EC4899';
    swatches.forEach(button => {
      const active = button.dataset.hex === '#ec4899';
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  });

  syncUI(currentHex, savedName, savedName ? savedName + ' saved' : 'Default palette');
})();
