import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ handle: string }> }
) {
  try {
    const { handle } = await params;
    const me = await getCurrentUser().catch(() => null);

    const user = await prisma.user.findUnique({
      where: { handle },
      select: {
        id: true,
        handle: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        createdAt: true,
        posts: {
          orderBy: { createdAt: 'desc' },
          include: {
            author: {
              select: {
                id: true,
                handle: true,
                displayName: true,
                avatarUrl: true,
              },
            },
            likes: true,
            comments: true,
          },
        },
        _count: {
          select: {
            followers: true,
            following: true,
            posts: true,
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    let isFollowing = false;
    if (me?.id && me.id !== user.id) {
      const follow = await prisma.follow.findFirst({
        where: {
          followerId: me.id,
          followingId: user.id,
        },
      });
      isFollowing = Boolean(follow);
    }

    return NextResponse.json({ user, isFollowing });
  } catch (error) {
    console.error('GET /api/users/[handle] error:', error);
    return NextResponse.json(
      { error: 'Failed to load profile' },
      { status: 500 }
    );
  }
}