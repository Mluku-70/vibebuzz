import { NextResponse } from 'next/server';
import { getSession, deleteUser } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function DELETE(request, { params }) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: 'Log in to manage users.' }, { status: 401 });
  }

  if (session.role !== 'admin') {
    return NextResponse.json({ error: 'Admins only.' }, { status: 403 });
  }

  const { email } = await params;
  const normalized = String(email || '').toLowerCase();

  if (normalized === String(session.email || '').toLowerCase()) {
    return NextResponse.json({ error: 'You cannot remove your own account.' }, { status: 400 });
  }

  await deleteUser(normalized);
  return NextResponse.json({ ok: true, email: normalized });
}
