import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { createStory, getCustomStories } from '@/lib/articles';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const articles = await getCustomStories();
  return NextResponse.json({ articles });
}

export async function POST(request) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: 'Log in to upload a story.' }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));

  try {
    const article = await createStory({
      title: body.title,
      category: body.category,
      excerpt: body.excerpt,
      body: body.body,
      image: body.image,
      author: session.name || session.email,
      authorEmail: session.email
    });

    return NextResponse.json({ article }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message || 'Could not upload that article.' }, { status: 400 });
  }
}
