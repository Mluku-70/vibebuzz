const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const toast = $('#toast');
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

/* Theme */
const themeToggle = $('#themeToggle');
const savedTheme = localStorage.getItem('vibebuzz-theme');
if (savedTheme) document.documentElement.dataset.theme = savedTheme;

themeToggle.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('vibebuzz-theme', next);
  showToast(next === 'light' ? 'Light vibe on.' : 'Dark vibe on.');
});

/* Mobile menu */
const menuToggle = $('#menuToggle');
const mainNav = $('#mainNav');

menuToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});

mainNav.addEventListener('click', event => {
  if (event.target.tagName === 'A') {
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }
});

/* Header search */
const searchToggle = $('#searchToggle');
const searchBar = $('#searchBar');
const searchClose = $('#searchClose');
const siteSearch = $('#siteSearch');

function toggleSearch(show) {
  searchBar.hidden = !show;
  if (show) siteSearch.focus();
  else siteSearch.value = '';
}

searchToggle.addEventListener('click', () => toggleSearch(searchBar.hidden));
searchClose.addEventListener('click', () => toggleSearch(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    toggleSearch(false);
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }
});

/* Category filtering and search */
let activeCategory = 'all';

const cards = $$('#buzzGrid .story-card');
const chips = $$('.filter-chips .chip');
const noResults = $('#noResults');

function applyFilters() {
  const query = siteSearch.value.trim().toLowerCase();
  let visible = 0;

  cards.forEach(card => {
    const category = card.dataset.category;
    const text = card.textContent.toLowerCase();
    const matchesCategory = activeCategory === 'all' || category === activeCategory;
    const matchesSearch = !query || text.includes(query);
    const show = matchesCategory && matchesSearch;
    card.hidden = !show;
    if (show) visible += 1;
  });

  noResults.hidden = visible > 0;
}

chips.forEach(chip => {
  chip.addEventListener('click', () => {
    chips.forEach(item => item.classList.remove('is-active'));
    chip.classList.add('is-active');
    activeCategory = chip.dataset.filter;
    applyFilters();
  });
});

siteSearch.addEventListener('input', () => {
  applyFilters();
  if (siteSearch.value.trim() && !location.hash.includes('buzz')) {
    $('#buzz').scrollIntoView({ behavior: 'smooth' });
  }
});

/* Newsletter */
const newsletterForm = $('#newsletterForm');
const newsletterEmail = $('#newsletterEmail');

newsletterForm.addEventListener('submit', event => {
  event.preventDefault();
  const value = newsletterEmail.value.trim();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  if (!valid) {
    showToast('Add a valid email address to join the list.');
    newsletterEmail.focus();
    return;
  }

  newsletterForm.reset();
  showToast('You’re on the list. Welcome to the buzz!');
});

/* Playlist button */
const playButton = $('#playButton');
let playing = false;

playButton.addEventListener('click', () => {
  playing = !playing;
  playButton.innerHTML = playing ? '❚❚ &nbsp;Pause the mix' : '▶ &nbsp;Play the mix';
  showToast(playing ? 'Playing the Vibe Buzz mix.' : 'Mix paused.');
});

/* Active nav highlight */
const sections = ['top', 'buzz', 'screen', 'culture', 'media', 'newsletter'].map(id => document.getElementById(id)).filter(Boolean);
const navLinks = $$('.main-nav a');

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const id = entry.target.id;
    navLinks.forEach(link => {
      const href = link.getAttribute('href').replace('#', '');
      link.classList.toggle('active', href === id || (id === 'screen' && href === '#screen'.slice(1)) || (id === 'culture' && href === 'culture'));
    });
  });
}, { rootMargin: '-45% 0px -50% 0px' });

sections.forEach(section => observer.observe(section));
