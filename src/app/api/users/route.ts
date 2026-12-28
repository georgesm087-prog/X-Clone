import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const me = await getCurrentUser().catch(() => null);

    const users = await prisma.user.findMany({
      select: {
        id: true,
        handle: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!me?.id) {
      return NextResponse.json({
        users: users.map((u) => ({
          ...u,
          isFollowing: false,
          isFollower: false,
        })),
      });
    }

    const [followingRows, followerRows] = await Promise.all([
      prisma.follow.findMany({
        where: { followerId: me.id },
        select: { followingId: true },
      }),
      prisma.follow.findMany({
        where: { followingId: me.id },
        select: { followerId: true },
      }),
    ]);

    const followingIds = new Set(followingRows.map((r) => r.followingId));
    const followerIds = new Set(followerRows.map((r) => r.followerId));

    return NextResponse.json({
      users: users.map((u) => ({
        ...u,
        isFollowing: followingIds.has(u.id),
        isFollower: followerIds.has(u.id),
      })),
    });
  } catch (error) {
    console.error('GET /api/users error:', error);
    return NextResponse.json(
      { users: [], error: 'Failed to load users' },
      { status: 500 }
    );
  }
}