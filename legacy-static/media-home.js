/* Renders the homepage Watch & See grid and the Most viewed media widget. */
(function () {
  const grid = document.getElementById('mediaGrid');
  const widget = document.getElementById('mostViewedMedia');
  const items = Array.isArray(window.VIBE_MEDIA) ? window.VIBE_MEDIA : [];
  if (!items.length) return;

  const viewLabel = window.formatMediaViews || (value => String(value));
  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[character]));

  const cardMarkup = item => {
    const isVideo = item.type === 'video';
    const thumb = isVideo ? item.thumb : item.cover;
    const length = isVideo ? item.duration : item.count + ' photos';
    return `
      <a class="media-card" href="media.html?id=${encodeURIComponent(item.id)}">
        <div class="media-card-thumb">
          <img src="${thumb}" alt="${escapeHtml(item.title)}" loading="lazy" />
          <span class="media-chip">${isVideo ? 'Video' : 'Photos'}</span>
          <span class="media-views">${viewLabel(item.views)} views</span>
          <span class="media-length">${length}</span>
          ${isVideo ? '<span class="media-play" aria-hidden="true"></span>' : ''}
        </div>
        <div class="media-card-body">
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.description)}</p>
          <span class="media-time">${escapeHtml(item.published)}</span>
        </div>
      </a>`;
  };

  const widgetMarkup = item => {
    const isVideo = item.type === 'video';
    const thumb = isVideo ? item.thumb : item.cover;
    const length = isVideo ? item.duration : item.count + ' pics';
    return `
      <li class="media-ranked-item">
        <a class="media-ranked-thumb" href="media.html?id=${encodeURIComponent(item.id)}" tabindex="-1" aria-hidden="true">
          <img src="${thumb}" alt="" loading="lazy" />
          ${isVideo ? '<span class="media-mini-play"></span>' : ''}
          <span class="media-mini-count">${length}</span>
        </a>
        <div class="media-ranked-copy">
          <span class="media-kind">${isVideo ? 'Video' : 'Photo gallery'} · ${viewLabel(item.views)} views</span>
          <a href="media.html?id=${encodeURIComponent(item.id)}">${escapeHtml(item.title)}</a>
        </div>
      </li>`;
  };

  if (grid) grid.innerHTML = items.map(cardMarkup).join('');

  if (widget) {
    widget.innerHTML = [...items]
      .sort((a, b) => b.views - a.views)
      .slice(0, 4)
      .map(widgetMarkup)
      .join('');
  }
})();
