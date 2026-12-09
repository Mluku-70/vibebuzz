'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { formatMediaViews } from '@/lib/media';
import { useToast } from './ToastProvider';

export default function MediaView({ item, related }) {
  const { showToast } = useToast();
  const isVideo = item.type === 'video';
  const photos = item.photos || [];
  const typeLabel = isVideo ? 'Video' : 'Photos';
  const typeTag = isVideo ? 'tag-pink' : 'tag-cyan';
  const lengthLabel = isVideo ? item.duration : item.count + ' photos';
  const [activePhoto, setActivePhoto] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [audioAvailable, setAudioAvailable] = useState(null);
  const [audioError, setAudioError] = useState(null);
  const closeRef = useRef(null);
  const lastFocusRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    setShareUrl(window.location.href);
  }, []);

  useEffect(() => {
    if (!isVideo || !videoRef.current) return;

    const video = videoRef.current;

    function handleError(event) {
      const error = event.target.error;
      if (!error) return;

      let message = 'Video could not play.';
      switch (error.code) {
        case 1: // MEDIA_ERR_ABORTED
          message = 'Video loading was aborted.';
          break;
        case 2: // MEDIA_ERR_NETWORK
          message = 'A network error occurred while loading the video.';
          break;
        case 3: // MEDIA_ERR_DECODE
          message = 'The video could not be decoded.';
          break;
        case 4: // MEDIA_ERR_SRC_NOT_SUPPORTED
          message = 'This video format is not supported.';
          break;
        default:
          message = error.message || 'Video could not play.';
      }

      if (/audio|device|sound|muted/i.test(message || '')) {
        setAudioError('No audio device is installed on this computer. The video will play without sound.');
        setAudioAvailable(false);
        try { video.muted = true; } catch {}
      } else {
        showToast(message);
      }
    }

    video.addEventListener('error', handleError);

    function checkAudio() {
      const check = () => {
        if (video.videoWidth > 0 || video.readyState >= 1) {
          const hasAudioTracks = video.audioTracks?.length > 0;
          const isMuted = video.muted;
          setAudioAvailable(hasAudioTracks && !isMuted);
        } else {
          requestAnimationFrame(check);
        }
      };
      check();
    }

    checkAudio();

    return () => {
      video.removeEventListener('error', handleError);
    };
  }, [isVideo]);

  function tryUnmute() {
    if (!isVideo || !videoRef.current) return;
    const video = videoRef.current;
    try {
      video.muted = false;
      setAudioAvailable(true);
      setAudioError(null);
    } catch {
      setAudioAvailable(false);
      setAudioError('No audio device is installed on this computer. The video will play without sound.');
    }
  }

  useEffect(() => {
    if (!lightboxOpen) return;

    document.body.classList.add('lightbox-open');
    const focusTimer = setTimeout(() => closeRef.current?.focus(), 30);

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setLightboxOpen(false);
      } else if (event.key === 'ArrowLeft') {
        setActivePhoto(index => (index - 1 + photos.length) % photos.length);
      } else if (event.key === 'ArrowRight') {
        setActivePhoto(index => (index + 1) % photos.length);
      }
    }

    document.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('lightbox-open');
    };
  }, [lightboxOpen, photos.length]);

  function openLightbox() {
    lastFocusRef.current = document.activeElement;
    setLightboxOpen(true);
  }

  function closeLightbox() {
    setLightboxOpen(false);
    if (lastFocusRef.current?.focus) {
      lastFocusRef.current.focus({ preventScroll: true });
    }
  }

  function movePhoto(step) {
    setActivePhoto(index => (index + step + photos.length) % photos.length);
  }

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

  const shareText = encodeURIComponent(item.title + ' — via Vibe Buzz');
  const encodedUrl = encodeURIComponent(shareUrl);

  return (
    <>
      <Link className="back-link" href="/#media">← Back to videos &amp; pictures</Link>

      <article className="media-article">
        <div className="media-heading">
          <span className={'tag ' + typeTag}>{typeLabel}</span>
          <p className="article-date">
            {item.published} · {lengthLabel} · {formatMediaViews(item.views)} views
          </p>
          <h1>{item.title}</h1>
          <p className="article-standfirst">{item.description}</p>
        </div>

        {isVideo ? (
          <>
            <div className="video-shell">
              <video
                ref={videoRef}
                id="mediaVideo"
                controls
                playsInline
                preload="metadata"
                poster={item.thumb}
                muted={audioAvailable === null || audioAvailable === false}
                onError={event => {
                  const error = event.target.error;
                  if (!error) return;
                  let message = error.message || 'Video could not play.';
                  if (/audio|device|sound|muted/i.test(message)) {
                    setAudioError('No audio device is installed on this computer. The video will play without sound.');
                    setAudioAvailable(false);
                  } else {
                    showToast(message);
                  }
                }}
                onPlay={() => {
                  if (audioAvailable === null) {
                    tryUnmute();
                  }
                }}
              >
                <source src={item.src} type="video/mp4" />
                Your browser does not support video playback.
              </video>
              <span className="video-sound" aria-hidden="true">🔊</span>
              {audioError && (
                <span className="video-sound-off" aria-label="No audio" title={audioError}>
                  Sound not available
                </span>
              )}
              {audioAvailable === null && (
                <span className="video-sound-off" aria-label="Checking audio">
                  Checking sound…
                </span>
              )}
            </div>
            <div className="media-body">
              <p>{item.description}</p>
              <p>Press play to watch it right here on Vibe Buzz.</p>
            </div>
          </>
        ) : (
          <>
            <div className="photo-gallery">
              <figure className="gallery-stage">
                <button className="gallery-open" id="galleryOpen" type="button" aria-label="Open photo viewer" onClick={openLightbox}>
                  <img id="galleryImage" src={photos[activePhoto]?.url} alt={photos[activePhoto]?.caption} />
                  <span className="gallery-zoom" aria-hidden="true">Tap to enlarge</span>
                </button>
                <figcaption id="galleryCaption">
                  {photos[activePhoto]?.caption} — {activePhoto + 1} of {photos.length}
                </figcaption>
              </figure>

              <div className="gallery-thumbs" role="group" aria-label="Choose a photo">
                {photos.map((photo, index) => (
                  <button
                    type="button"
                    className={'gallery-thumb' + (index === activePhoto ? ' is-active' : '')}
                    data-index={index}
                    aria-label={'Show photo ' + (index + 1) + ': ' + photo.caption}
                    aria-current={index === activePhoto ? 'true' : undefined}
                    key={photo.url + index}
                    onClick={() => setActivePhoto(index)}
                  >
                    <img src={photo.url} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            </div>

            <div className="media-body">
              <p>{item.description}</p>
              <p>Tap any photo for a closer look, then use the arrows to move through the gallery.</p>
            </div>
          </>
        )}

        <div className="share-row">
          <span>Share with the crew</span>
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
      </article>

      <section className="related">
        <div className="section-head compact">
          <div><p className="eyebrow">KEEP WATCHING</p><h2>More to see</h2></div>
          <Link className="text-link" href="/#media">All videos &amp; pictures →</Link>
        </div>
        <div className="related-grid">
          {related.map(entry => {
            const relatedThumb = entry.type === 'video' ? entry.thumb : entry.cover;
            return (
              <Link className="related-card" href={'/media/' + encodeURIComponent(entry.id)} key={entry.id}>
                <img src={relatedThumb} alt="" loading="lazy" />
                <div>
                  <span className={'tag ' + (entry.type === 'video' ? 'tag-pink' : 'tag-cyan')}>
                    {entry.type === 'video' ? 'Video' : 'Photos'}
                  </span>
                  <h3>{entry.title}</h3>
                  <p className="related-media-meta">{formatMediaViews(entry.views)} views</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {lightboxOpen ? (
        <div
          className="lightbox"
          id="lightbox"
          onClick={event => {
            if (event.target === event.currentTarget) closeLightbox();
          }}
        >
          <div className="lightbox-panel" role="dialog" aria-modal="true" aria-label={item.title + ' photo viewer'}>
            <button type="button" className="lightbox-close" id="lightboxClose" aria-label="Close photo viewer" ref={closeRef} onClick={closeLightbox}>
              ✕
            </button>
            <button type="button" className="lightbox-nav prev" id="lightboxPrev" aria-label="Previous photo" onClick={() => movePhoto(-1)}>
              ←
            </button>
            <img id="lightboxImage" src={photos[activePhoto]?.url} alt={photos[activePhoto]?.caption} />
            <button type="button" className="lightbox-nav next" id="lightboxNext" aria-label="Next photo" onClick={() => movePhoto(1)}>
              →
            </button>
            <div className="lightbox-foot">
              <p id="lightboxCaption">{photos[activePhoto]?.caption}</p>
              <span id="lightboxCount">{activePhoto + 1} / {photos.length}</span>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
