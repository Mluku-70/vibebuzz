(function () {
  try {
    const saved = JSON.parse(localStorage.getItem('vibebuzz-accent') || 'null');
    if (saved && saved.hex) {
      document.documentElement.style.setProperty('--pink', saved.hex);
    }
  } catch {
    /* Ignore malformed saved preferences. */
  }
})();
