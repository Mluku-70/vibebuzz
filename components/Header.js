'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useSearch } from './SearchProvider';
import { useToast } from './ToastProvider';

const NAV_ITEMS = [
  { key: 'home', label: 'Home', href: '/' },
  { key: 'music', label: 'Music', href: '/stories?category=music' },
  { key: 'movies', label: 'Movies & TV', href: '/stories?category=movies' },
  { key: 'celebrity', label: 'Celebrity', href: '/stories?category=celebrity' },
  { key: 'culture', label: 'Culture', href: '/stories?category=culture' },
  { key: 'watch', label: 'Watch', href: '/#media' },
  { key: 'stories', label: 'All stories', href: '/stories' },
  { key: 'events', label: 'Events', href: '/#newsletter' }
];

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

function ThemeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
      <circle cx="12" cy="12" r="4" />
    </svg>
  );
}

function AccountIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3.4" />
      <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 16V4m0 0L8 8m4-4 4 4" />
      <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
    </svg>
  );
}

export default function Header({ active = 'home' }) {
  const pathname = usePathname();
  const router = useRouter();
  const { query, setQuery } = useSearch();
  const { showToast } = useToast();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const searchInputRef = useRef(null);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setSearchValue('');
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = event => {
      if (event.key !== 'Escape') return;
      setMenuOpen(false);
      setSearchOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  function toggleTheme() {
    const root = document.documentElement;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('vibebuzz-theme', next);
    } catch {
      /* Storage can be unavailable in private previews. */
    }
    showToast(next === 'light' ? 'Light vibe on.' : 'Dark vibe on.');
  }

  function toggleSearch() {
    const next = !searchOpen;
    setSearchOpen(next);

    if (next) {
      setTimeout(() => searchInputRef.current?.focus(), 30);
    } else {
      setSearchValue('');
      if (pathname === '/') setQuery('');
    }
  }

  function onSearchChange(event) {
    const value = event.target.value;
    setSearchValue(value);
    if (pathname === '/') setQuery(value);
  }

  function onSearchSubmit(event) {
    event.preventDefault();
    const value = searchValue.trim();

    if (pathname === '/') {
      setQuery(value);
      document.getElementById('buzz')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    router.push(value ? '/stories?q=' + encodeURIComponent(value) : '/stories');
    setSearchOpen(false);
    setSearchValue('');
  }

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Link className="logo" href="/" aria-label="Vibe Buzz home">
          <span className="logo-mark" aria-hidden="true"><i /><i /><i /></span>
          <span className="logo-text">VIBE<span>BUZZ</span></span>
        </Link>

        <button
          className="menu-toggle"
          id="menuToggle"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(value => !value)}
        >
          <span /><span /><span />
        </button>

        <nav className={'main-nav' + (menuOpen ? ' open' : '')} id="mainNav" aria-label="Main navigation">
          {NAV_ITEMS.map(item => (
            <Link
              key={item.key}
              href={item.href}
              className={active === item.key ? 'active' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            className="icon-btn"
            id="searchToggle"
            aria-label={searchOpen ? 'Close search' : 'Search stories'}
            aria-expanded={searchOpen}
            onClick={toggleSearch}
          >
            <SearchIcon />
          </button>
          <button className="icon-btn" id="themeToggle" aria-label="Toggle theme" onClick={toggleTheme}>
            <ThemeIcon />
          </button>
          <Link className="upload-btn" href="/admin#editor" aria-label="Upload a story" title="Upload a story">
            <UploadIcon />
            <span>Upload story</span>
          </Link>
          <Link className="icon-btn" href="/admin" aria-label="Account and admin" title="Account">
            <AccountIcon />
          </Link>
          <Link className="subscribe-btn" href="/#newsletter">Subscribe</Link>
        </div>
      </div>

      <form className="search-bar" id="searchBar" hidden={!searchOpen} onSubmit={onSearchSubmit}>
        <SearchIcon />
        <input
          type="search"
          id="siteSearch"
          ref={searchInputRef}
          value={searchValue}
          onChange={onSearchChange}
          placeholder="Search artists, films, stories…"
          aria-label="Search stories"
        />
        <button type="button" id="searchClose" aria-label="Close search" onClick={toggleSearch}>✕</button>
      </form>
    </header>
  );
}
