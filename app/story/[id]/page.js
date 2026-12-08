import { notFound } from 'next/navigation';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import StoryView from '@/components/StoryView';
import { getAllStories } from '@/lib/articles';
import { getSession } from '@/lib/auth';
import { canManageStory } from '@/lib/permissions';
import { getRelatedStories } from '@/lib/stories';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { id } = await params;
  const stories = await getAllStories();
  const story = stories.find(item => item.id === id);

  if (!story) return { title: 'Story not found' };

  const image = story.image && story.image.startsWith('http') ? story.image : undefined;

  return {
    title: story.title,
    description: story.excerpt,
    openGraph: {
      type: 'article',
      title: story.title + ' — Vibe Buzz',
      description: story.excerpt,
      images: image ? [image] : undefined
    }
  };
}

export default async function StoryPage({ params }) {
  const { id } = await params;
  const stories = await getAllStories();
  const story = stories.find(item => item.id === id);

  if (!story) notFound();

  const session = await getSession();
  const canManage = canManageStory(session, story);
  const related = getRelatedStories(stories, story);

  return (
    <>
      <Header active="stories" />
      <main id="main" className="wrap article-page">
        <StoryView story={story} related={related} canManage={canManage} />
      </main>
      <Footer />
    </>
  );
}
