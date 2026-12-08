const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const CATEGORY_LABELS = {
  music: 'Music',
  movies: 'Movies',
  tv: 'TV',
  celebrity: 'Celebrity',
  culture: 'Culture'
};

const toast = $('#toast');
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

/* Theme */
const themeToggle = $('#themeToggle');
const savedTheme = localStorage.getItem('vibebuzz-theme');
if (savedTheme) document.documentElement.dataset.theme = savedTheme;

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('vibebuzz-theme', next);
    showToast(next === 'light' ? 'Light vibe on.' : 'Dark vibe on.');
  });
}

/* Mobile menu */
const menuToggle = $('#menuToggle');
const mainNav = $('#mainNav');
let menuOpen = false;

function setMenu(open) {
  if (!mainNav || !menuToggle) return;
  menuOpen = open;
  mainNav.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', () => setMenu(!menuOpen));
  mainNav.addEventListener('click', event => {
    if (event.target.tagName === 'A') setMenu(false);
  });
}

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') setMenu(false);
});

/* Archive data and state */
const stories = window.VIBE_STORIES || [];
const grid = $('#archiveGrid');
const empty = $('#archiveEmpty');
const count = $('#archiveCount');
const search = $('#archiveSearch');
const chips = $$('.filter-chips .chip');
const reset = $('#resetArchive');
const params = new URLSearchParams(location.search);

let activeCategory = (params.get('category') || 'all').toLowerCase();
if (!['all', ...Object.keys(CATEGORY_LABELS)].includes(activeCategory)) activeCategory = 'all';

function storyCard(story) {
  const category = story.category.toLowerCase();
  return `
    <a class="archive-card" href="story.html?id=${encodeURIComponent(story.id)}" data-category="${category}">
      <div class="archive-img"><img src="${story.image}" alt="" loading="lazy" /></div>
      <div class="archive-body">
        <span class="tag tag-${category}">${story.category}</span>
        <h2>${story.title}</h2>
        <p>${story.excerpt}</p>
        <span class="archive-meta">${story.date} · ${story.readTime}</span>
      </div>
    </a>`;
}

grid.innerHTML = stories.map(storyCard).join('');
const cards = $$('.archive-card', grid);

function syncCategory(category) {
  activeCategory = category;
  chips.forEach(chip => chip.classList.toggle('is-active', chip.dataset.category === category));

  try {
    const next = new URL(location.href);
    if (category === 'all') next.searchParams.delete('category');
    else next.searchParams.set('category', category);
    history.replaceState({}, '', next);
  } catch {
    /* Some local file previews block URL updates; filtering still works. */
  }
}

function applyFilters() {
  const query = search.value.trim().toLowerCase();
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

  count.textContent = visible === 1 ? '1 story' : visible + ' stories';
  empty.hidden = visible > 0;
  grid.hidden = visible === 0;
}

chips.forEach(chip => {
  chip.addEventListener('click', () => {
    syncCategory(chip.dataset.category);
    applyFilters();
  });
});

let searchTimer;
search.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => applyFilters(), 90);
});

reset.addEventListener('click', () => {
  syncCategory('all');
  search.value = '';
  applyFilters();
  search.focus();
});

const searchToggle = $('#archiveSearchToggle');
if (searchToggle) {
  searchToggle.addEventListener('click', () => {
    search.focus();
    search.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

syncCategory(activeCategory);
applyFilters();
