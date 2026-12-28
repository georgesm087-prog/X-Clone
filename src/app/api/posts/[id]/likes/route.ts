import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const me = await getCurrentUser();
    if (!me?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: postId } = await params;
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const existing = await prisma.like.findFirst({
      where: { postId, userId: me.id },
    });

    if (!existing) {
      await prisma.like.create({
        data: { postId, userId: me.id },
      });
    }

    const rawCount = await prisma.like.count({ where: { postId } });
    const likesCount = Math.max(1, Number(rawCount) || 1);

    return NextResponse.json({ liked: true, likesCount });
  } catch (error) {
    console.error('POST /api/posts/[id]/like error:', error);
    return NextResponse.json(
      { error: 'Failed to save like', likesCount: 1 },
      { status: 500 }
    );
  }
}