'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { categorySlug, tagClass } from '@/lib/stories';
import { useToast } from './ToastProvider';

export default function StoryView({ story, related, canManage = false }) {
  const router = useRouter();
  const { showToast } = useToast();
  const articleRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [shareUrl, setShareUrl] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setShareUrl(window.location.href);
  }, []);

  useEffect(() => {
    function updateProgress() {
      const article = articleRef.current;
      if (!article) return;

      const start = article.offsetTop;
      const end = start + article.offsetHeight - window.innerHeight;
      const ratio = end <= start ? 1 : (window.scrollY - start) / end;
      setProgress(Math.min(100, Math.max(0, ratio * 100)));
    }

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);

    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Link copied. Spread the buzz.');
    } catch {
      const field = document.createElement('textarea');
      field.value = window.location.href;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      document.execCommand('copy');
      field.remove();
      showToast('Link copied. Spread the buzz.');
    }
  }

  async function removeStory() {
    const confirmed = window.confirm('Delete "' + story.title + '"? This cannot be undone.');
    if (!confirmed) return;

    setDeleting(true);

    try {
      const response = await fetch('/api/articles/' + encodeURIComponent(story.id), {
        method: 'DELETE'
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        showToast(data.error || 'Could not delete that story.');
        setDeleting(false);
        return;
      }

      showToast('Story deleted from the buzz.');
      router.push('/stories');
      router.refresh();
    } catch {
      showToast('Could not delete that story. Try again.');
      setDeleting(false);
    }
  }

  const shareText = encodeURIComponent(story.title + ' — via Vibe Buzz');
  const encodedUrl = encodeURIComponent(shareUrl);

  return (
    <>
      <div className="reading-progress" aria-hidden="true">
        <i id="readingProgress" style={{ width: progress + '%' }} />
      </div>

      <Link className="back-link" href="/">← Back to the buzz</Link>

      <article className="article-feature" ref={articleRef}>
        <div className="article-heading">
          <Link className={'tag ' + tagClass(story.category)} href={'/stories?category=' + categorySlug(story.category)}>
            {story.category}
          </Link>
          <p className="article-date">
            {story.date} · {story.readTime}{story.author ? ' · By ' + story.author : ''}
          </p>
          <h1>{story.title}</h1>
          <p className="article-standfirst">{story.excerpt}</p>
        </div>

        <img className="article-image" src={story.image} alt={story.title} />

        <div className="article-body">
          {story.body.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </div>

        <div className="share-row">
          <span>Share the buzz</span>
          <button type="button" className="share-btn" id="copyLink" onClick={copyLink}>Copy link</button>
          <a
            className="share-btn"
            href={'https://twitter.com/intent/tweet?text=' + shareText + '&url=' + encodedUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            X
          </a>
          <a
            className="share-btn"
            href={'https://wa.me/?text=' + shareText + '%20' + encodedUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
        </div>

        {canManage ? (
          <section className="article-tools" aria-label="Story management">
            <div>
              <p className="eyebrow">STORY TOOLS</p>
              <p>Manage this story. Changes go live on Vibe Buzz immediately.</p>
            </div>
            <div className="article-tools-actions">
              <Link className="article-tool" href={'/admin?edit=' + encodeURIComponent(story.id)}>
                Edit story
              </Link>
              <button
                type="button"
                className="article-tool is-danger"
                id="deleteStory"
                onClick={removeStory}
                disabled={deleting}
              >
                {deleting ? 'Deleting…' : 'Delete story'}
              </button>
            </div>
          </section>
        ) : null}

        <div className="article-end"><span>✦</span><p>That&apos;s the buzz. Keep the vibe going.</p></div>
      </article>

      <section className="related">
        <div className="section-head compact">
          <div><p className="eyebrow">KEEP READING</p><h2>More of the vibe</h2></div>
          <Link className="text-link" href="/stories">All stories →</Link>
        </div>
        <div className="related-grid">
          {related.map(item => (
            <Link className="related-card" href={'/story/' + encodeURIComponent(item.id)} key={item.id}>
              <img src={item.image} alt="" loading="lazy" />
              <div>
                <span className={'tag ' + tagClass(item.category)}>{item.category}</span>
                <h3>{item.title}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
