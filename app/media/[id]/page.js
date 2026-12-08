import { notFound } from 'next/navigation';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import MediaView from '@/components/MediaView';
import { findMedia, mediaItems } from '@/lib/media';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const item = findMedia(id);

  if (!item) return { title: 'Media not found' };

  const thumb = item.type === 'video' ? item.thumb : item.cover;

  return {
    title: item.title,
    description: item.description,
    openGraph: {
      type: 'website',
      title: item.title + ' — Vibe Buzz',
      description: item.description,
      images: [thumb]
    }
  };
}

export default async function MediaPage({ params }) {
  const { id } = await params;
  const item = findMedia(id);

  if (!item) notFound();

  const related = mediaItems
    .filter(entry => entry.id !== item.id)
    .sort((a, b) => b.views - a.views)
    .slice(0, 3);

  return (
    <>
      <Header active="watch" />
      <main id="main" className="wrap media-page">
        <MediaView item={item} related={related} />
      </main>
      <Footer />
    </>
  );
}
