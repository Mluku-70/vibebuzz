import { redirect } from 'next/navigation';
import AdminDashboard from '@/components/AdminDashboard';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import { getAllStories, getCustomStories } from '@/lib/articles';
import { getSession } from '@/lib/auth';
import { canManageStory } from '@/lib/permissions';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Story studio',
  description: 'Upload stories, edit your articles and manage the Vibe Buzz feed.'
};

export default async function AdminPage({ searchParams }) {
  const session = await getSession();
  if (!session) redirect('/login');

  const params = await searchParams;
  const editId = typeof params.edit === 'string' ? params.edit : null;
  const stories = await getAllStories();
  const editingArticle = editId ? stories.find(story => story.id === editId) || null : null;

  if (editId && !editingArticle) redirect('/admin');

  if (editingArticle && !canManageStory(session, editingArticle)) {
    redirect('/story/' + encodeURIComponent(editingArticle.id));
  }

  const customStories = await getCustomStories();
  const articles = session.role === 'admin'
    ? customStories
    : customStories.filter(story => String(story.authorEmail || '').toLowerCase() === String(session.email).toLowerCase());

  return (
    <>
      <Header active="" />
      <main id="main" className="wrap admin-page">
        <AdminDashboard session={session} articles={articles} editingArticle={editingArticle} />
      </main>
      <Footer />
    </>
  );
}
