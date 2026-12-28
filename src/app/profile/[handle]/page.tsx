'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import NavBar from '@/components/NavBar';
import ProfileView from '@/components/ProfileView';
import AskGrok from '@/components/AskGrok';

interface CurrentUser {
  id: string;
  handle: string;
  displayName?: string | null;
  avatarUrl?: string | null;
}

export default function ProfilePage() {
  const params = useParams<{ handle: string }>();
  const handle = params?.handle ?? '';

  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [profileUser, setProfileUser] = useState<any>(null);
  const [initialIsFollowing, setInitialIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!handle) return;
    let cancelled = false;
    setLoading(true);

    async function load() {
      try {
        const [meRes, userRes] = await Promise.all([
          fetch('/api/auth/me', { cache: 'no-store' }),
          fetch(`/api/users/${encodeURIComponent(handle)}`, {
            cache: 'no-store',
          }),
        ]);

        if (cancelled) return;

        let me: CurrentUser | null = null;
        if (meRes.ok) {
          const meData = await meRes.json().catch(() => null);
          const u = meData?.user ?? (meData?.id ? meData : null);
          if (u && u.id && u.handle) {
            me = u;
            setCurrentUser(u);
          }
        }

        if (userRes.ok) {
          const data = await userRes.json().catch(() => null);
          const user = data?.user ?? data?.profile ?? data;
          if (user && (user.id || user.handle)) {
            setProfileUser({
              ...user,
              posts: data?.posts ?? user.posts ?? [],
            });
            setInitialIsFollowing(
              Boolean(data?.isFollowing ?? user.isFollowing ?? false)
            );
            return;
          }
        }

        // Fallback to logged-in user if own profile API returned 404/empty
        if (me && me.handle.toLowerCase() === handle.toLowerCase()) {
          setProfileUser({ ...me, posts: [] });
          setInitialIsFollowing(false);
        } else {
          setProfileUser(null);
        }
      } catch {
        if (!cancelled) setProfileUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [handle]);

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl bg-white text-black">
      <NavBar user={currentUser as never} />

      <main className="min-h-screen flex-1 border-r border-gray-200">
        {loading ? (
          <p className="p-6 text-sm text-gray-500">Loading profile…</p>
        ) : (
          <ProfileView
            profileUser={profileUser}
            currentUser={currentUser}
            initialIsFollowing={initialIsFollowing}
          />
        )}
      </main>

      <div className="hidden w-80 shrink-0 p-4 lg:block">
        <AskGrok />
      </div>
    </div>
  );
}