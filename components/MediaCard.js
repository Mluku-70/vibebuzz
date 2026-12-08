import Link from 'next/link';
import { formatMediaViews } from '@/lib/media';

export default function MediaCard({ item }) {
  const isVideo = item.type === 'video';
  const thumb = isVideo ? item.thumb : item.cover;
  const length = isVideo ? item.duration : item.count + ' photos';

  return (
    <Link className="media-card" href={'/media/' + encodeURIComponent(item.id)}>
      <div className="media-card-thumb">
        <img src={thumb} alt={item.title} loading="lazy" />
        <span className="media-chip">{isVideo ? 'Video' : 'Photos'}</span>
        <span className="media-views">{formatMediaViews(item.views)} views</span>
        <span className="media-length">{length}</span>
        {isVideo ? <span className="media-play" aria-hidden="true" /> : null}
      </div>
      <div className="media-card-body">
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <span className="media-time">{item.published}</span>
      </div>
    </Link>
  );
}
