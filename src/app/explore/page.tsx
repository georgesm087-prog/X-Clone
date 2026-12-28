'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import NavBar from '@/components/NavBar';
import FollowButton from '@/components/FollowButton';
import AskGrok from '@/components/AskGrok';

interface ExploreUser {
  id: string;
  handle: string;
  displayName?: string | null;
  avatarUrl?: string | null;
  bio?: string | null;
  isFollowing?: boolean;
}

interface CurrentUser {
  id: string;
  handle: string;
  displayName?: string | null;
  avatarUrl?: string | null;
}

export default function ExplorePage() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [users, setUsers] = useState<ExploreUser[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setStatusNote(null);
      try {
        const [meRes, usersRes] = await Promise.all([
          fetch('/api/auth/me', { cache: 'no-store' }),
          fetch('/api/users', { cache: 'no-store' }),
        ]);

        if (cancelled) return;

        let me: CurrentUser | null = null;
        if (meRes.ok) {
          const meData = await meRes.json().catch(() => null);
          const u = meData?.user ?? (meData?.id ? meData : null);
          if (u?.id && u?.handle) {
            me = u;
            setCurrentUser(u);
          }
        }

        if (!usersRes.ok) {
          setStatusNote(`/api/users returned ${usersRes.status}`);
          setUsers([]);
          return;
        }

        const data = await usersRes.json().catch(() => null);
        const list: ExploreUser[] = Array.isArray(data)
          ? data
          : data?.users ?? data?.accounts ?? data?.data ?? [];

        const filtered = me ? list.filter((u) => u.id !== me!.id) : list;
        setUsers(filtered);
      } catch {
        if (!cancelled) {
          setStatusNote('Could not reach /api/users');
          setUsers([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        (u.displayName ?? '').toLowerCase().includes(q) ||
        u.handle.toLowerCase().includes(q)
    );
  }, [users, query]);

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl bg-white text-black">
      <NavBar user={currentUser as never} />

      <main className="min-h-screen flex-1 border-r border-gray-200">
        <div className="sticky top-0 z-10 border-b border-gray-200 bg-white px-4 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search accounts by name or @handle..."
              className="w-full rounded-full bg-gray-100 py-2.5 pr-4 pl-10 text-sm text-gray-900 placeholder:text-gray-400 focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="border-b border-gray-200 px-4 py-3 text-sm font-extrabold">
          Who to follow
        </div>

        {loading ? (
          <p className="p-6 text-sm text-gray-500">Loading accounts…</p>
        ) : statusNote ? (
          <p className="p-8 text-center text-sm text-rose-600">{statusNote}</p>
        ) : filteredUsers.length === 0 ? (
          <p className="p-8 text-center text-sm text-gray-500">
            No accounts found.
          </p>
        ) : (
          filteredUsers.map((user) => {
            const label = user.displayName || user.handle;
            return (
              <div
                key={user.id || user.handle}
                className="flex items-center justify-between border-b border-gray-200 px-4 py-3.5 transition hover:bg-gray-50"
              >
                <Link
                  href={`/profile/${user.handle}`}
                  className="flex min-w-0 items-center gap-3"
                >
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={label}
                      className="h-11 w-11 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-500 text-base font-bold text-white">
                      {label.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 leading-snug">
                    <p className="truncate text-sm font-bold text-black">
                      {label}
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      @{user.handle}
                    </p>
                  </div>
                </Link>

                <FollowButton
                  targetHandle={user.handle}
                  initialIsFollowing={Boolean(user.isFollowing)}
                />
              </div>
            );
          })
        )}
      </main>

      <div className="hidden w-80 shrink-0 p-4 lg:block">
        <AskGrok />
      </div>
    </div>
  );
}