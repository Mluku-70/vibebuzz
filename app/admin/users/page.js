import Link from 'next/link';
import { redirect } from 'next/navigation';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import AdminUserRow from '@/components/AdminUserRow';
import { getAllStories } from '@/lib/articles';
import { getPublicUsers, getSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Users',
  robots: {
    index: false,
    follow: false
  }
};

export default async function AdminUsersPage() {
  const session = await getSession();
  if (!session) redirect('/login');
  if (session.role !== 'admin') redirect('/admin');

  const users = await getPublicUsers();
  const stories = await getAllStories();

  const rows = users.map(user => ({
    ...user,
    storyCount: stories.filter(story => String(story.authorEmail || '').toLowerCase() === user.email.toLowerCase()).length
  }));

  return (
    <>
      <Header active="" />
      <main id="main" className="wrap admin-page">
        <div className="admin-shell">
          <div className="admin-head">
            <div>
              <p className="eyebrow">ADMIN ONLY</p>
              <h1>Users</h1>
              <p className="tagline">Signed in as {session.email}</p>
            </div>
            <div className="admin-actions">
              <Link className="admin-ghost" href="/admin">← Back to studio</Link>
            </div>
          </div>

          <section className="admin-card">
            <div className="admin-card-head">
              <div>
                <p className="eyebrow">ACCOUNTS</p>
                <h2>{rows.length} {rows.length === 1 ? 'user' : 'users'}</h2>
              </div>
              <span className="admin-note">Admin-only view. Passwords are never displayed.</span>
            </div>

            <div className="users-table-wrap">
              <table className="users-table">
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Email</th>
                    <th scope="col">Role</th>
                    <th scope="col">Stories</th>
                    <th scope="col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map(user => (
                    <AdminUserRow key={user.email} user={user} sessionEmail={session.email} />
                  ))}
                </tbody>
              </table>
            </div>

            <p className="admin-note users-footnote">
              Only admins can open this page. Readers are sent back to their studio. Admins cannot remove their own account.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
