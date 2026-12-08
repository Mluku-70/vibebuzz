/* Renders a video page or a photo gallery from the shared media data. */
(function () {
  const root = document.getElementById('mediaRoot');
  const params = new URLSearchParams(location.search);
  const id = params.get('id');
  const items = Array.isArray(window.VIBE_MEDIA) ? window.VIBE_MEDIA : [];
  const item = items.find(entry => entry.id === id);
  const toast = document.getElementById('toast');
  const viewLabel = window.formatMediaViews || (value => String(value));
  let toastTimer;

  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function setMeta(attribute, value) {
    let tag = document.querySelector('meta[' + attribute + ']');
    if (tag) tag.setAttribute('content', value);
  }

  /* Theme */
  const savedTheme = localStorage.getItem('vibebuzz-theme');
  if (savedTheme) document.documentElement.dataset.theme = savedTheme;

  document.getElementById('themeToggle').addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('vibebuzz-theme', next);
    showToast(next === 'light' ? 'Light vibe on.' : 'Dark vibe on.');
  });

  /* Mobile menu */
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');
  let menuOpen = false;

  function setMenu(open) {
    menuOpen = open;
    mainNav.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  menuToggle.addEventListener('click', () => setMenu(!menuOpen));
  mainNav.addEventListener('click', event => {
    if (event.target.tagName === 'A') setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') setMenu(false);
  });

  if (!item) {
    root.innerHTML = `
      <div class="empty-article">
        <p class="eyebrow">MEDIA NOT FOUND</p>
        <h1>That moment got away.</h1>
        <p>We couldn’t find the video or picture gallery you were looking for.</p>
        <a class="back-link" href="index.html#media">← Browse videos & pictures</a>
      </div>`;
    document.title = 'Media not found — Vibe Buzz';
    return;
  }

  const isVideo = item.type === 'video';
  const thumb = isVideo ? item.thumb : item.cover;
  const typeLabel = isVideo ? 'Video' : 'Photos';
  const typeTag = isVideo ? 'tag-pink' : 'tag-cyan';
  const lengthLabel = isVideo ? item.duration : item.count + ' photos';

  document.title = item.title + ' — Vibe Buzz';
  setMeta('name="description"', item.description);
  setMeta('property="og:title"', item.title + ' — Vibe Buzz');
  setMeta('property="og:description"', item.description);
  setMeta('property="og:image"', thumb);

  const shareText = encodeURIComponent(item.title + ' — via Vibe Buzz');
  const shareUrl = encodeURIComponent(location.href);

  function shareMarkup() {
    return `
      <div class="share-row">
        <span>Share with the crew</span>
        <button type="button" class="share-btn" id="copyLink">Copy link</button>
        <a class="share-btn" href="https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}" target="_blank" rel="noopener">X</a>
        <a class="share-btn" href="https://wa.me/?text=${shareText}%20${shareUrl}" target="_blank" rel="noopener">WhatsApp</a>
      </div>`;
  }

  function relatedMarkup() {
    const related = items
      .filter(entry => entry.id !== item.id)
      .sort((a, b) => b.views - a.views)
      .slice(0, 3);

    return `
      <section class="related">
        <div class="section-head compact">
          <div><p class="eyebrow">KEEP WATCHING</p><h2>More to see</h2></div>
          <a class="text-link" href="index.html#media">All videos & pictures →</a>
        </div>
        <div class="related-grid">
          ${related.map(entry => {
            const relatedThumb = entry.type === 'video' ? entry.thumb : entry.cover;
            return `
              <a class="related-card" href="media.html?id=${encodeURIComponent(entry.id)}">
                <img src="${relatedThumb}" alt="" loading="lazy" />
                <div>
                  <span class="tag ${entry.type === 'video' ? 'tag-pink' : 'tag-cyan'}">${entry.type === 'video' ? 'Video' : 'Photos'}</span>
                  <h3>${escapeHtml(entry.title)}</h3>
                  <p class="related-media-meta">${viewLabel(entry.views)} views</p>
                </div>
              </a>`;
          }).join('')}
        </div>
      </section>`;
  }

  function bindShare() {
    const copyLink = document.getElementById('copyLink');
    if (!copyLink) return;

    copyLink.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(location.href);
        showToast('Link copied. Spread the buzz.');
      } catch {
        const field = document.createElement('textarea');
        field.value = location.href;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        document.execCommand('copy');
        field.remove();
        showToast('Link copied. Spread the buzz.');
      }
    });
  }

  if (isVideo) {
    root.innerHTML = `
      <a class="back-link" href="index.html#media">← Back to videos & pictures</a>
      <article class="media-article">
        <div class="media-heading">
          <span class="tag ${typeTag}">${typeLabel}</span>
          <p class="article-date">${item.published} · ${lengthLabel} · ${viewLabel(item.views)} views</p>
          <h1>${escapeHtml(item.title)}</h1>
          <p class="article-standfirst">${escapeHtml(item.description)}</p>
        </div>
        <div class="video-shell">
          <video id="mediaVideo" controls playsinline preload="metadata" poster="${item.thumb}">
            <source src="${item.src}" type="video/mp4" />
            Your browser does not support video playback.
          </video>
        </div>
        <div class="media-body">
          <p>${escapeHtml(item.description)}</p>
          <p>Press play to watch it right here on Vibe Buzz.</p>
        </div>
        ${shareMarkup()}
      </article>
      ${relatedMarkup()}`;

    bindShare();
    return;
  }

  const photos = item.photos || [];
  root.innerHTML = `
    <a class="back-link" href="index.html#media">← Back to videos & pictures</a>
    <article class="media-article">
      <div class="media-heading">
        <span class="tag ${typeTag}">${typeLabel}</span>
        <p class="article-date">${item.published} · ${lengthLabel} · ${viewLabel(item.views)} views</p>
        <h1>${escapeHtml(item.title)}</h1>
        <p class="article-standfirst">${escapeHtml(item.description)}</p>
      </div>
      <div class="photo-gallery">
        <figure class="gallery-stage">
          <button class="gallery-open" id="galleryOpen" type="button" aria-label="Open photo viewer">
            <img id="galleryImage" src="${photos[0].url}" alt="${escapeHtml(photos[0].caption)}" />
            <span class="gallery-zoom" aria-hidden="true">Tap to enlarge</span>
          </button>
          <figcaption id="galleryCaption">${escapeHtml(photos[0].caption)} — 1 of ${photos.length}</figcaption>
        </figure>
        <div class="gallery-thumbs" role="group" aria-label="Choose a photo">
          ${photos.map((photo, index) => `
            <button type="button" class="gallery-thumb${index === 0 ? ' is-active' : ''}" data-index="${index}" aria-label="Show photo ${index + 1}: ${escapeHtml(photo.caption)}"${index === 0 ? ' aria-current="true"' : ''}>
              <img src="${photo.url}" alt="" loading="lazy" />
            </button>`).join('')}
        </div>
      </div>
      <div class="media-body">
        <p>${escapeHtml(item.description)}</p>
        <p>Tap any photo for a closer look, then use the arrows to move through the gallery.</p>
      </div>
      ${shareMarkup()}
    </article>
    ${relatedMarkup()}`;

  bindShare();

  /* In-page photo viewer */
  const galleryImage = document.getElementById('galleryImage');
  const galleryCaption = document.getElementById('galleryCaption');
  const galleryOpen = document.getElementById('galleryOpen');
  const thumbs = [...root.querySelectorAll('.gallery-thumb')];
  let activePhoto = 0;
  let lastFocus = null;

  const lightbox = document.createElement('div');
  lightbox.className = 'lightbox';
  lightbox.id = 'lightbox';
  lightbox.hidden = true;
  lightbox.innerHTML = `
    <div class="lightbox-panel" role="dialog" aria-modal="true" aria-label="${escapeHtml(item.title)} photo viewer">
      <button type="button" class="lightbox-close" id="lightboxClose" aria-label="Close photo viewer">✕</button>
      <button type="button" class="lightbox-nav prev" id="lightboxPrev" aria-label="Previous photo">←</button>
      <img id="lightboxImage" src="${photos[0].url}" alt="${escapeHtml(photos[0].caption)}" />
      <button type="button" class="lightbox-nav next" id="lightboxNext" aria-label="Next photo">→</button>
      <div class="lightbox-foot">
        <p id="lightboxCaption">${escapeHtml(photos[0].caption)}</p>
        <span id="lightboxCount">1 / ${photos.length}</span>
      </div>
    </div>`;

  document.body.appendChild(lightbox);
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCount = document.getElementById('lightboxCount');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxPrev = document.getElementById('lightboxPrev');
  const lightboxNext = document.getElementById('lightboxNext');

  function paintPhoto(index, syncLightbox = true) {
    activePhoto = (index + photos.length) % photos.length;
    const photo = photos[activePhoto];

    galleryImage.src = photo.url;
    galleryImage.alt = photo.caption;
    galleryCaption.textContent = photo.caption + ' — ' + (activePhoto + 1) + ' of ' + photos.length;

    thumbs.forEach((thumb, thumbIndex) => {
      const isActive = thumbIndex === activePhoto;
      thumb.classList.toggle('is-active', isActive);
      if (isActive) thumb.setAttribute('aria-current', 'true');
      else thumb.removeAttribute('aria-current');
    });

    if (syncLightbox) {
      lightboxImage.src = photo.url;
      lightboxImage.alt = photo.caption;
      lightboxCaption.textContent = photo.caption;
      lightboxCount.textContent = (activePhoto + 1) + ' / ' + photos.length;
    }
  }

  function openLightbox() {
    lastFocus = document.activeElement;
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    paintPhoto(activePhoto);
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.classList.remove('lightbox-open');
    if (lastFocus) lastFocus.focus();
  }

  thumbs.forEach(thumb => {
    thumb.addEventListener('click', () => paintPhoto(Number(thumb.dataset.index)));
  });

  galleryOpen.addEventListener('click', openLightbox);
  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => paintPhoto(activePhoto - 1));
  lightboxNext.addEventListener('click', () => paintPhoto(activePhoto + 1));
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', event => {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') paintPhoto(activePhoto - 1);
    if (event.key === 'ArrowRight') paintPhoto(activePhoto + 1);
  });
})();
