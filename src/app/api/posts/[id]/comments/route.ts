import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: postId } = await params;
    const comments = await prisma.comment.findMany({
      where: { postId },
      orderBy: { createdAt: 'asc' },
      include: {
        author: {
          select: {
            id: true,
            handle: true,
            displayName: true,
            avatarUrl: true,
          },
        },
      },
    });
    return NextResponse.json({ comments });
  } catch (error) {
    console.error('GET /api/posts/[id]/comments error:', error);
    return NextResponse.json(
      { comments: [], error: 'Failed to load replies' },
      { status: 500 }
    );
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const me = await getCurrentUser();
    if (!me?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: postId } = await params;
    const body = await req.json().catch(() => null);
    const content = typeof body?.content === 'string' ? body.content.trim() : '';

    if (!content) {
      return NextResponse.json({ error: 'Reply cannot be empty' }, { status: 400 });
    }

    const comment = await prisma.comment.create({
      data: {
        postId,
        authorId: me.id, // change to userId if your Comment model uses userId
        content,
      },
      include: {
        author: {
          select: {
            id: true,
            handle: true,
            displayName: true,
            avatarUrl: true,
          },
        },
      },
    });

    const commentsCount = await prisma.comment.count({ where: { postId } });
    return NextResponse.json({ comment, commentsCount }, { status: 201 });
  } catch (error) {
    console.error('POST /api/posts/[id]/comments error:', error);
    return NextResponse.json(
      { error: 'Failed to post reply' },
      { status: 500 }
    );
  }
}