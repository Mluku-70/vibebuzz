'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { formatMediaViews } from '@/lib/media';
import { categorySlug, tagClass } from '@/lib/stories';
import Footer from './Footer';
import Header from './Header';
import MediaCard from './MediaCard';
import Newsletter from './Newsletter';
import { useSearch } from './SearchProvider';
import { useToast } from './ToastProvider';

const TRENDING = [
  {
    id: 'the-sound-taking-over-every-nairobi-night-why-everyone-is-dancing-to-it',
    title: 'The sound taking over Nairobi nights',
    meta: 'Music · 92 buzz'
  },
  {
    id: 'the-season-finale-that-broke-every-group-chat',
    title: 'The finale that broke every group chat',
    meta: 'TV · 88 buzz'
  },
  {
    id: 'every-release-worth-your-cinema-seat-this-weekend',
    title: 'Every release worth your cinema seat',
    meta: 'Movies · 81 buzz'
  },
  {
    id: 'the-red-carpet-looks-that-did-all-the-talking',
    title: 'The red carpet looks that did all the talking',
    meta: 'Celebrity · 76 buzz'
  },
  {
    id: 'inside-the-festival-making-room-for-every-kind-of-vibe',
    title: 'Inside the festival making room for every vibe',
    meta: 'Culture · 71 buzz'
  }
];

const MOST_BUZZED = [
  {
    id: 'the-sound-taking-over-every-nairobi-night-why-everyone-is-dancing-to-it',
    title: 'The sound taking over Nairobi nights',
    reads: '24.8k reads'
  },
  {
    id: 'the-season-finale-that-broke-every-group-chat',
    title: 'The finale that broke every group chat',
    reads: '19.2k reads'
  },
  {
    id: 'every-release-worth-your-cinema-seat-this-weekend',
    title: 'Every release worth your cinema seat',
    reads: '15.6k reads'
  },
  {
    id: 'heres-the-playlist-soundtracking-the-whole-week',
    title: 'The playlist soundtracking the week',
    reads: '12.1k reads'
  }
];

const HOT_TOPICS = [
  { label: '#NairobiSound', category: 'music' },
  { label: '#FestivalSeason', category: 'culture' },
  { label: '#FridayDrop', category: 'music' },
  { label: '#RedCarpet', category: 'celebrity' },
  { label: '#Streaming', category: 'tv' }
];

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'music', label: 'Music' },
  { key: 'movies', label: 'Movies' },
  { key: 'tv', label: 'TV' },
  { key: 'celebrity', label: 'Celebrity' },
  { key: 'culture', label: 'Culture' }
];

const SPOTLIGHT_MOVIES = [
  'the-weekend-watchlist-three-films-one-very-good-popcorn',
  'why-everyone-is-suddenly-rewatching-this-old-series'
];

const SPOTLIGHT_CULTURE = [
  'the-red-carpet-looks-that-did-all-the-talking',
  'how-the-citys-creative-scene-is-rewriting-the-weekend'
];

export default function HomePage({ stories, mediaItems }) {
  const { query } = useSearch();
  const { showToast } = useToast();
  const [category, setCategory] = useState('all');
  const [playing, setPlaying] = useState(false);

  const storyMap = useMemo(() => new Map(stories.map(story => [story.id, story])), [stories]);
  const mediaMap = useMemo(() => new Map(mediaItems.map(item => [item.id, item])), [mediaItems]);

  const hero = stories[0];
  const sideStories = stories.slice(1, 3);
  const buzzStories = stories.slice(3, 9);
  const mostViewed = useMemo(
    () => [...mediaItems].sort((a, b) => b.views - a.views).slice(0, 4),
    [mediaItems]
  );
  const trendingItems = TRENDING.filter(item => storyMap.has(item.id));
  const mostBuzzed = MOST_BUZZED.filter(item => storyMap.has(item.id));

  const visibleStories = buzzStories.filter(story => {
    const categoryMatch = category === 'all' || categorySlug(story.category) === category;
    const searchMatch = !query.trim() || [story.title, story.excerpt, story.category].join(' ').toLowerCase().includes(query.trim().toLowerCase());
    return categoryMatch && searchMatch;
  });

  const movies = SPOTLIGHT_MOVIES.map(id => storyMap.get(id)).filter(Boolean);
  const culture = SPOTLIGHT_CULTURE.map(id => storyMap.get(id)).filter(Boolean);

  function togglePlaylist() {
    const next = !playing;
    setPlaying(next);
    showToast(next ? 'Playing the Vibe Buzz mix.' : 'Mix paused.');
  }

  if (!hero) return null;

  return (
    <>
      <Header active="home" />

      <div className="ticker" aria-label="Trending topics">
        <span className="ticker-label">NOW BUZZING</span>
        <div className="ticker-track">
          <span>Nairobi sound check</span><b>✦</b><span>Streaming shake-up</span><b>✦</b><span>Festival season</span><b>✦</b><span>Red carpet moments</span><b>✦</b><span>Friday drop</span><b>✦</b>
          <span>Nairobi sound check</span><b>✦</b><span>Streaming shake-up</span><b>✦</b><span>Festival season</span><b>✦</b><span>Red carpet moments</span><b>✦</b><span>Friday drop</span><b>✦</b>
        </div>
      </div>

      <main id="main">
        <section className="hero wrap">
          <article className="hero-feature">
            <img src={hero.image} alt={hero.title} />
            <div className="hero-overlay">
              <Link className={'tag ' + tagClass(hero.category)} href={'/stories?category=' + categorySlug(hero.category)}>
                {hero.category}
              </Link>
              <p className="hero-kicker">{hero.custom ? 'From the community' : 'The big story'}</p>
              <h1>{hero.title}</h1>
              <p className="hero-copy">{hero.excerpt}</p>
              <Link className="hero-link" href={'/story/' + encodeURIComponent(hero.id)}>
                Read the story <span>→</span>
              </Link>
            </div>
          </article>

          <aside className="hero-side">
            {sideStories.map(story => (
              <article className="side-story" key={story.id}>
                <img src={story.image} alt="" loading="lazy" />
                <div>
                  <Link className={'tag ' + tagClass(story.category)} href={'/stories?category=' + categorySlug(story.category)}>
                    {story.category}
                  </Link>
                  <h3><Link href={'/story/' + encodeURIComponent(story.id)}>{story.title}</Link></h3>
                  <p className="meta">{story.date}</p>
                </div>
              </article>
            ))}
            <div className="vibe-card">
              <p className="vibe-label">THE VIBE METER</p>
              <div className="vibe-row"><span>Live music</span><div className="meter"><i style={{ '--w': '92%' }} /></div><b>92</b></div>
              <div className="vibe-row"><span>Streaming</span><div className="meter"><i style={{ '--w': '78%' }} /></div><b>78</b></div>
              <div className="vibe-row"><span>Red carpet</span><div className="meter"><i style={{ '--w': '64%' }} /></div><b>64</b></div>
            </div>
          </aside>
        </section>

        <section className="buzz-section wrap" id="buzz">
          <div className="section-head">
            <div>
              <p className="eyebrow">FRESH OFF THE FEED</p>
              <h2>The Buzz</h2>
              <p className="tagline">Feel the vibe know the buzz.</p>
            </div>
            <div className="filter-chips" role="group" aria-label="Filter stories">
              {FILTERS.map(filter => (
                <button
                  className={'chip' + (category === filter.key ? ' is-active' : '')}
                  data-filter={filter.key}
                  key={filter.key}
                  type="button"
                  onClick={() => setCategory(filter.key)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <div className="buzz-layout">
            <aside className="trending-rail" aria-label="Trending now">
              <div className="aside-card trending-card">
                <div className="aside-head"><h3>Trending</h3><span>RIGHT NOW</span></div>
                <ol className="trending-list">
                  {trendingItems.map((item, index) => (
                    <li key={item.id}>
                      <b>{String(index + 1).padStart(2, '0')}</b>
                      <div>
                        <Link href={'/story/' + encodeURIComponent(item.id)}>{item.title}</Link>
                        <small>{item.meta}</small>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="aside-card trending-topics">
                <p className="eyebrow">HOT TOPICS</p>
                <div className="topic-tags">
                  {HOT_TOPICS.map(topic => (
                    <Link key={topic.label} href={'/stories?category=' + topic.category}>{topic.label}</Link>
                  ))}
                </div>
              </div>
            </aside>

            <div className="card-grid" id="buzzGrid">
              {visibleStories.map(story => (
                <article className="story-card" data-category={categorySlug(story.category)} key={story.id}>
                  <div className="card-img">
                    <img src={story.image} alt={story.title} loading="lazy" />
                  </div>
                  <div className="card-body">
                    <span className={'tag ' + tagClass(story.category)}>{story.category}</span>
                    <h3><Link href={'/story/' + encodeURIComponent(story.id)}>{story.title}</Link></h3>
                    <p>{story.excerpt}</p>
                    <p className="meta">{story.date}</p>
                  </div>
                </article>
              ))}
            </div>

            <aside className="buzz-aside">
              <div className="aside-card">
                <div className="aside-head"><h3>Most buzzed</h3><span>THIS WEEK</span></div>
                <ol className="ranked">
                  {mostBuzzed.map((item, index) => (
                    <li key={item.id}>
                      <b>{String(index + 1).padStart(2, '0')}</b>
                      <span><Link href={'/story/' + encodeURIComponent(item.id)}>{item.title}</Link></span>
                      <small>{item.reads}</small>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="aside-card media-widget">
                <div className="aside-head"><h3>Most viewed</h3><span>PICS &amp; VIDEOS</span></div>
                <ol className="media-ranked" id="mostViewedMedia">
                  {mostViewed.map(item => {
                    const isVideo = item.type === 'video';
                    const thumb = isVideo ? item.thumb : item.cover;
                    const length = isVideo ? item.duration : item.count + ' pics';
                    return (
                      <li className="media-ranked-item" key={item.id}>
                        <Link className="media-ranked-thumb" href={'/media/' + encodeURIComponent(item.id)} tabIndex={-1} aria-hidden="true">
                          <img src={thumb} alt="" loading="lazy" />
                          {isVideo ? <span className="media-mini-play" /> : null}
                          <span className="media-mini-count">{length}</span>
                        </Link>
                        <div className="media-ranked-copy">
                          <span className="media-kind">{isVideo ? 'Video' : 'Photo gallery'} · {formatMediaViews(item.views)} views</span>
                          <Link href={'/media/' + encodeURIComponent(item.id)}>{item.title}</Link>
                        </div>
                      </li>
                    );
                  })}
                </ol>
                <Link className="media-widget-link" href="/#media">See all videos &amp; pictures →</Link>
              </div>

              <div className="aside-card playlist">
                <p className="eyebrow">ON REPEAT</p>
                <h3>The Vibe Buzz playlist</h3>
                <p>Our editors&apos; picks, updated every Friday.</p>
                <button className="play-btn" type="button" id="playButton" onClick={togglePlaylist}>
                  {playing ? '❚❚  Pause the mix' : '▶  Play the mix'}
                </button>
              </div>

              <div className="aside-card follow">
                <p className="eyebrow">STAY IN THE LOOP</p>
                <h3>Follow the buzz</h3>
                <div className="socials">
                  <Link href="/#newsletter">IG</Link>
                  <Link href="/#newsletter">X</Link>
                  <Link href="/#newsletter">TT</Link>
                  <Link href="/#newsletter">YT</Link>
                </div>
              </div>
            </aside>
          </div>

          {visibleStories.length === 0 ? (
            <p className="no-results" id="noResults">No stories match that search. Try another vibe.</p>
          ) : null}

          <div className="archive-cta">
            <Link className="archive-cta-link" href="/stories">
              Browse all {stories.length} stories <span>→</span>
            </Link>
          </div>

          <div className="upload-cta">
            <div>
              <p className="eyebrow">YOUR TURN</p>
              <h2>Got a story? Upload it.</h2>
              <p>Readers and admins can publish a story with a cover image and a draft from their files.</p>
            </div>
            <Link className="upload-cta-btn" href="/admin#editor">
              Upload your story <span>→</span>
            </Link>
          </div>
        </section>

        <section className="spotlight wrap" id="screen">
          <div className="section-head compact">
            <div><p className="eyebrow">SCREEN TIME</p><h2>Movies &amp; TV</h2></div>
            <Link className="text-link" href="/stories">See all stories →</Link>
          </div>
          <div className="spotlight-grid">
            {movies.map(story => (
              <SpotlightCard story={story} key={story.id} />
            ))}
          </div>
        </section>

        <section className="spotlight wrap" id="culture">
          <div className="section-head compact">
            <div><p className="eyebrow">THE CULTURE DESK</p><h2>Celebrity &amp; Culture</h2></div>
            <Link className="text-link" href="/stories">See all stories →</Link>
          </div>
          <div className="spotlight-grid">
            {culture.map(story => (
              <SpotlightCard story={story} key={story.id} />
            ))}
          </div>
        </section>

        <section className="media-section wrap" id="media">
          <div className="section-head">
            <div>
              <p className="eyebrow">WATCH &amp; SEE</p>
              <h2>Videos &amp; pictures</h2>
              <p className="tagline">The moments worth replaying — tap to open them right here.</p>
            </div>
            <Link className="text-link" href="/stories">More stories →</Link>
          </div>
          <div className="media-grid" id="mediaGrid">
            {mediaItems.map(item => <MediaCard item={item} key={item.id} />)}
          </div>
        </section>

        <Newsletter />
      </main>

      <Footer />
    </>
  );
}

function SpotlightCard({ story }) {
  return (
    <article className="spotlight-card">
      <img src={story.image} alt="" loading="lazy" />
      <div>
        <span className={'tag ' + tagClass(story.category)}>{story.category}</span>
        <h3><Link href={'/story/' + encodeURIComponent(story.id)}>{story.title}</Link></h3>
        <p>{story.excerpt}</p>
      </div>
    </article>
  );
}
