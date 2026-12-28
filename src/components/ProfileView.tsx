'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Calendar, Camera, X } from 'lucide-react';
import PostCard from './PostCard';
import FollowButton from './FollowButton';

interface ProfileViewProps {
  profileUser: any;
  currentUser: any;
  initialIsFollowing?: boolean;
}

export default function ProfileView({
  profileUser,
  currentUser,
  initialIsFollowing = false,
}: ProfileViewProps) {
  const router = useRouter();
  const isOwner = Boolean(
    profileUser?.id && currentUser?.id && profileUser.id === currentUser.id
  );

  const [followersCount, setFollowersCount] = useState<number>(
    profileUser?._count?.followers ?? profileUser?.followersCount ?? 0
  );
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [displayNameInput, setDisplayNameInput] = useState(
    profileUser?.displayName || ''
  );
  const [bio, setBio] = useState(profileUser?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(profileUser?.avatarUrl || '');

  if (!profileUser) {
    return (
      <div className="p-6 text-sm text-gray-500">
        User not found.
      </div>
    );
  }

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileUser.handle) return;
    setSaving(true);
    try {
      const res = await fetch(
        `/api/users/${encodeURIComponent(profileUser.handle)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            displayName: displayNameInput,
            bio,
            avatarUrl,
          }),
        }
      );

      if (res.ok) {
        setIsEditing(false);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const shownName = profileUser.displayName || profileUser.handle || 'User';
  const posts = Array.isArray(profileUser.posts) ? profileUser.posts : [];

  return (
    <div>
      <header className="sticky top-0 z-10 flex items-center gap-6 border-b border-gray-200 bg-white/80 px-4 py-2 backdrop-blur-md">
        <button
          type="button"
          onClick={() => router.push('/home')}
          className="rounded-full p-2 transition hover:bg-gray-100"
          aria-label="Back to home"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-lg font-extrabold leading-tight">{shownName}</h1>
          <p className="text-xs text-gray-500">
            {profileUser._count?.posts ?? posts.length} posts
          </p>
        </div>
      </header>

      <div className="h-44 bg-gradient-to-r from-sky-500 to-blue-600" />

      <div className="px-4 pb-4">
        <div className="relative z-10 -mt-16 mb-3 flex items-end justify-between">
          <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-sky-500 text-4xl font-extrabold text-white shadow-sm">
            {profileUser.avatarUrl ? (
              <img
                src={profileUser.avatarUrl}
                alt={shownName}
                className="h-full w-full object-cover"
              />
            ) : (
              shownName[0]?.toUpperCase()
            )}
          </div>

          {isOwner ? (
            <button
              type="button"
              onClick={() => {
                setDisplayNameInput(profileUser.displayName || '');
                setBio(profileUser.bio || '');
                setAvatarUrl(profileUser.avatarUrl || '');
                setIsEditing(true);
              }}
              className="rounded-full border border-gray-300 px-4 py-2 text-sm font-bold transition hover:bg-gray-100"
            >
              Edit profile
            </button>
          ) : (
            <FollowButton
              targetHandle={profileUser.handle ?? ''}
              initialIsFollowing={initialIsFollowing}
              onToggle={(nextFollowing, nextFollowersCount) => {
                setFollowersCount((prev) =>
                  typeof nextFollowersCount === 'number'
                    ? nextFollowersCount
                    : Math.max(0, prev + (nextFollowing ? 1 : -1))
                );
              }}
            />
          )}
        </div>

        <div>
          <h2 className="text-xl font-extrabold text-gray-900">{shownName}</h2>
          <p className="text-sm text-gray-500">@{profileUser.handle}</p>

          {profileUser.bio && (
            <p className="mt-3 whitespace-pre-line text-sm text-gray-800">
              {profileUser.bio}
            </p>
          )}

          <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
            <Calendar className="h-4 w-4" />
            <span>
              Joined{' '}
              {profileUser.createdAt
                ? new Date(profileUser.createdAt).toLocaleDateString('en-US', {
                    month: 'long',
                    year: 'numeric',
                  })
                : 'September 2026'}
            </span>
          </div>

          <div className="mt-3 flex gap-5 text-sm">
            <span>
              <strong className="text-gray-900">
                {profileUser._count?.following ?? profileUser.followingCount ?? 0}
              </strong>{' '}
              <span className="text-gray-500">Following</span>
            </span>
            <span>
              <strong className="text-gray-900">{followersCount}</strong>{' '}
              <span className="text-gray-500">Followers</span>
            </span>
          </div>
        </div>
      </div>

      <div className="border-b border-gray-200 px-4">
        <div className="inline-block border-b-4 border-sky-500 py-3 text-sm font-bold text-gray-900">
          Posts
        </div>
      </div>

      <div className="divide-y divide-gray-200">
        {posts.length > 0 ? (
          posts.map((post: any) => (
            <PostCard
              key={post.id}
              post={post}
              currentUserId={currentUser?.id}
            />
          ))
        ) : (
          <div className="p-10 text-center text-sm text-gray-500">
            @{profileUser.handle} hasn&apos;t posted anything yet.
          </div>
        )}
      </div>

      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveProfile}
            className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="rounded-full p-1.5 hover:bg-gray-100"
                  aria-label="Close modal"
                >
                  <X className="h-5 w-5" />
                </button>
                <h3 className="text-lg font-extrabold">Edit profile</h3>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-black px-4 py-1.5 text-sm font-bold text-white hover:bg-gray-800 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>

            <div className="h-28 bg-gradient-to-r from-sky-500 to-blue-600" />

            <div className="px-4 pb-6">
              <div className="relative -mt-12 mb-4 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-sky-600 text-2xl font-bold text-white">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Avatar preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  shownName[0]?.toUpperCase()
                )}
                <label className="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/35 text-white transition hover:bg-black/50">
                  <Camera className="h-5 w-5" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarUpload}
                  />
                </label>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-500">
                    Name
                  </label>
                  <input
                    type="text"
                    value={displayNameInput}
                    onChange={(e) => setDisplayNameInput(e.target.value)}
                    placeholder="Your display name"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-500">
                    Bio
                  </label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell people about yourself..."
                    className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-500">
                    Avatar Image URL (or click the camera icon above to upload a photo)
                  </label>
                  <input
                    type="text"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-sky-500"
                  />
                </div>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}