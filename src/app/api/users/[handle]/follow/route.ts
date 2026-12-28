import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ handle: string }> }
) {
  try {
    const me = await getCurrentUser();
    if (!me?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { handle } = await params;
    const target = await prisma.user.findUnique({
      where: { handle },
      select: { id: true },
    });

    if (!target) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (target.id === me.id) {
      return NextResponse.json(
        { error: 'Cannot follow yourself' },
        { status: 400 }
      );
    }

    const existing = await prisma.follow.findFirst({
      where: {
        followerId: me.id,
        followingId: target.id,
      },
    });

    let following: boolean;
    if (existing) {
      await prisma.follow.deleteMany({
        where: {
          followerId: me.id,
          followingId: target.id,
        },
      });
      following = false;
    } else {
      await prisma.follow.create({
        data: {
          followerId: me.id,
          followingId: target.id,
        },
      });
      following = true;
    }

    const followersCount = await prisma.follow.count({
      where: { followingId: target.id },
    });

    return NextResponse.json({ following, followersCount });
  } catch (error) {
    console.error('POST /api/users/[handle]/follow error:', error);
    return NextResponse.json(
      { error: 'Failed to toggle follow' },
      { status: 500 }
    );
  }
}