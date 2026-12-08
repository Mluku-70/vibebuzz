import { NextResponse } from 'next/server';
import { getSession, setSession } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: 'Log in before upgrading to an admin.' }, { status: 401 });
  }

  const upgraded = {
    ...session,
    role: 'admin',
    upgradedAt: new Date().toISOString()
  };

  await setSession(upgraded);
  return NextResponse.json({ session: upgraded });
}
