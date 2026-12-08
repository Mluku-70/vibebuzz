import { NextResponse } from 'next/server';
import { authenticate, setSession } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const email = String(body.email || '').trim();
  const password = String(body.password || '');
  const user = await authenticate(email, password);

  if (!user) {
    return NextResponse.json(
      { error: 'Wrong email or password. Try again — there is no lockout or timeout.' },
      { status: 401 }
    );
  }

  const session = {
    email: user.email,
    name: user.name,
    role: user.role,
    signedInAt: new Date().toISOString()
  };

  await setSession(session);
  return NextResponse.json({ session });
}
