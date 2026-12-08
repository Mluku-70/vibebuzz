import ArchivePage from '@/components/ArchivePage';
import { getAllStories } from '@/lib/articles';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'All stories',
  description: 'Every Vibe Buzz story in one place — music, movies, TV, celebrity and culture. Feel the vibe know the buzz.'
};

const VALID_CATEGORIES = ['music', 'movies', 'tv', 'celebrity', 'culture'];

export default async function StoriesPage({ searchParams }) {
  const params = await searchParams;
  const rawCategory = typeof params.category === 'string' ? params.category.toLowerCase() : 'all';
  const category = VALID_CATEGORIES.includes(rawCategory) ? rawCategory : 'all';
  const query = typeof params.q === 'string' ? params.q : '';
  const stories = await getAllStories();

  return <ArchivePage stories={stories} initialCategory={category} initialQuery={query} />;
}
