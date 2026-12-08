import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { deleteStory, getStoryById, updateStory } from '@/lib/articles';
import { canManageStory } from '@/lib/permissions';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(request, { params }) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: 'Log in to edit an article.' }, { status: 401 });
  }

  const { id } = await params;
  const story = await getStoryById(id);

  if (!story) {
    return NextResponse.json({ error: 'That story no longer exists.' }, { status: 404 });
  }

  if (!canManageStory(session, story)) {
    return NextResponse.json(
      { error: 'You can only edit stories that you uploaded. Admins can edit every story.' },
      { status: 403 }
    );
  }

  const body = await request.json().catch(() => ({}));

  try {
    const article = await updateStory(id, {
      title: body.title,
      category: body.category,
      excerpt: body.excerpt,
      body: body.body,
      image: body.image,
      author: session.name || session.email,
      authorEmail: session.email
    });

    return NextResponse.json({ article });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || 'Could not update that article.' },
      { status: error.status || 400 }
    );
  }
}

export async function DELETE(request, { params }) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: 'Log in to delete an article.' }, { status: 401 });
  }

  const { id } = await params;
  const story = await getStoryById(id);

  if (!story) {
    return NextResponse.json({ error: 'That story no longer exists.' }, { status: 404 });
  }

  if (!canManageStory(session, story)) {
    return NextResponse.json(
      { error: 'You can only delete stories that you uploaded. Admins can delete every story.' },
      { status: 403 }
    );
  }

  await deleteStory(id);
  return NextResponse.json({ ok: true, id });
}
