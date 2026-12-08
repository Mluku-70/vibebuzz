import { redirect } from 'next/navigation';
import Footer from '@/components/Footer';
import Header from '@/components/Header';
import LoginForm from '@/components/LoginForm';
import { getSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Log in',
  description: 'Log in to Vibe Buzz and manage your account or publish stories.'
};

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect('/admin');

  return (
    <>
      <Header active="" />
      <main id="main" className="wrap auth-page">
        <LoginForm />
      </main>
      <Footer />
    </>
  );
}
