'use client';

import { useState } from 'react';

export interface FollowButtonProps {
  targetHandle?: string;
  handle?: string;
  initialIsFollowing?: boolean;
  onToggle?: (nextFollowing: boolean, followersCount?: number) => void;
  className?: string;
}

export default function FollowButton({
  targetHandle,
  handle,
  initialIsFollowing = false,
  onToggle,
  className = '',
}: FollowButtonProps) {
  const resolvedHandle = targetHandle || handle || '';
  const [following, setFollowing] = useState<boolean>(initialIsFollowing);
  const [hovering, setHovering] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const handleToggle = async () => {
    if (loading || !resolvedHandle) return;
    setLoading(true);

    const previous = following;
    const optimistic = !previous;
    setFollowing(optimistic);

    try {
      const response = await fetch(
        `/api/users/${encodeURIComponent(resolvedHandle)}/follow`,
        { method: 'POST' }
      );

      if (!response.ok) {
        setFollowing(previous);
        return;
      }

      const data: { following?: boolean; followersCount?: number } =
        await response.json().catch(() => ({}));
      const nextFollowing =
        typeof data.following === 'boolean' ? data.following : optimistic;

      setFollowing(nextFollowing);
      onToggle?.(
        nextFollowing,
        typeof data.followersCount === 'number'
          ? data.followersCount
          : undefined
      );
    } catch {
      setFollowing(previous);
    } finally {
      setLoading(false);
    }
  };

  const label = following ? (hovering ? 'Unfollow' : 'Following') : 'Follow';

  return (
    <button
      type="button"
      disabled={loading}
      onClick={handleToggle}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      className={`rounded-full px-5 py-2 text-sm font-bold transition disabled:opacity-50 ${
        following
          ? hovering
            ? 'border border-rose-500 bg-rose-50 text-rose-600'
            : 'border border-gray-300 bg-white text-black hover:bg-gray-100'
          : 'bg-black text-white hover:bg-gray-800'
      } ${className}`}
    >
      {loading ? '...' : label}
    </button>
  );
}