import HomePage from '@/components/HomePage';
import { getAllStories } from '@/lib/articles';
import { mediaItems } from '@/lib/media';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const stories = await getAllStories();
  return <HomePage stories={stories} mediaItems={mediaItems} />;
}
