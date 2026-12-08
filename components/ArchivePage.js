'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { categorySlug, tagClass } from '@/lib/stories';
import Footer from './Footer';
import Header from './Header';

const CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'music', label: 'Music' },
  { key: 'movies', label: 'Movies' },
  { key: 'tv', label: 'TV' },
  { key: 'celebrity', label: 'Celebrity' },
  { key: 'culture', label: 'Culture' }
];

export default function ArchivePage({ stories, initialCategory = 'all', initialQuery = '' }) {
  const router = useRouter();
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState(initialQuery);

  const visible = stories.filter(story => {
    const categoryMatch = category === 'all' || categorySlug(story.category) === category;
    const searchMatch = !query.trim() || [story.title, story.excerpt, story.category, story.author].join(' ').toLowerCase().includes(query.trim().toLowerCase());
    return categoryMatch && searchMatch;
  });

  function chooseCategory(next) {
    setCategory(next);
    const url = next === 'all' ? '/stories' : '/stories?category=' + next;
    router.replace(url, { scroll: false });
  }

  function reset() {
    setCategory('all');
    setQuery('');
    router.replace('/stories', { scroll: false });
    if (typeof document !== 'undefined') {
      document.getElementById('archiveSearch')?.focus();
    }
  }

  return (
    <>
      <Header active="stories" />

      <main id="main" className="wrap archive-page">
        <div className="archive-head">
          <div>
            <p className="eyebrow">THE WHOLE FEED</p>
            <h1>All the buzz</h1>
            <p className="tagline">Every story, every vibe. Feel the vibe know the buzz.</p>
          </div>
          <p className="archive-count" id="archiveCount" aria-live="polite">
            {visible.length === 1 ? '1 story' : visible.length + ' stories'}
          </p>
        </div>

        <div className="archive-toolbar">
          <label className="archive-search" htmlFor="archiveSearch">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="search"
              id="archiveSearch"
              placeholder="Search every story…"
              autoComplete="off"
              value={query}
              onChange={event => setQuery(event.target.value)}
            />
          </label>

          <div className="filter-chips" role="group" aria-label="Filter stories by category">
            {CATEGORIES.map(item => (
              <button
                className={'chip' + (category === item.key ? ' is-active' : '')}
                data-category={item.key}
                key={item.key}
                type="button"
                onClick={() => chooseCategory(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {visible.length > 0 ? (
          <div className="archive-grid" id="archiveGrid">
            {visible.map(story => (
              <Link
                className="archive-card"
                href={'/story/' + encodeURIComponent(story.id)}
                data-category={categorySlug(story.category)}
                key={story.id}
              >
                <div className="archive-img"><img src={story.image} alt="" loading="lazy" /></div>
                <div className="archive-body">
                  <span className={'tag ' + tagClass(story.category)}>{story.category}</span>
                  <h2>{story.title}</h2>
                  <p>{story.excerpt}</p>
                  <span className="archive-meta">
                    {story.date} · {story.readTime}{story.author ? ' · By ' + story.author : ''}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : null}

        {visible.length === 0 ? (
          <div className="archive-empty" id="archiveEmpty">
            <p className="eyebrow">NO MATCHES</p>
            <h2>No stories on that vibe yet.</h2>
            <p>Try a different word or switch back to all stories.</p>
            <button className="chip is-active" id="resetArchive" type="button" onClick={reset}>
              Show all stories
            </button>
          </div>
        ) : null}
      </main>

      <Footer />
    </>
  );
}
