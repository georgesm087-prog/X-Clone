'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Heart, MessageCircle } from 'lucide-react';

export interface PostComment {
  id: string;
  content: string;
  createdAt?: string | Date;
  author: {
    id: string;
    handle: string;
    displayName?: string | null;
    avatarUrl?: string | null;
  };
}

export interface PostItem {
  id: string;
  content: string;
  createdAt?: string | Date;
  author: {
    id: string;
    handle: string;
    displayName?: string | null;
    avatarUrl?: string | null;
  };
  likesCount?: number | null;
  likedByMe?: boolean | null;
  commentsCount?: number | null;
  comments?: PostComment[];
}

function safeNum(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : fallback;
}

export default function PostCard({ post }: { post: PostItem }) {
  const startLiked = Boolean(post.likedByMe);
  const startLikes = safeNum(post.likesCount, 0);

  const [liked, setLiked] = useState(startLiked);
  const [likesCount, setLikesCount] = useState<number>(
    startLiked ? Math.max(1, startLikes) : startLikes
  );
  const [likePending, setLikePending] = useState(false);

  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replyPending, setReplyPending] = useState(false);
  const [comments, setComments] = useState<PostComment[]>(post.comments ?? []);
  const [commentsCount, setCommentsCount] = useState<number>(
    safeNum(post.commentsCount, post.comments?.length ?? 0)
  );

  const authorLabel = post.author.displayName || post.author.handle;

  async function handleLike() {
    if (likePending) return;

    const nextCount = Math.max(1, safeNum(likesCount, 0));
    setLiked(true);
    setLikesCount(nextCount);
    setLikePending(true);

    try {
      const res = await fetch(
        `/api/posts/${encodeURIComponent(post.id)}/like`,
        {
          method: 'POST',
          cache: 'no-store',
        }
      );

      const data = await res.json().catch(() => null);
      const apiCount = safeNum(data?.likesCount, nextCount);
      setLiked(true);
      setLikesCount(Math.max(1, apiCount));
    } finally {
      setLikePending(false);
    }
  }

  async function openReplies() {
    const next = !replyOpen;
    setReplyOpen(next);
    if (next && comments.length === 0 && commentsCount > 0) {
      const res = await fetch(
        `/api/posts/${encodeURIComponent(post.id)}/comments`,
        { cache: 'no-store' }
      );
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (Array.isArray(data?.comments)) setComments(data.comments);
      }
    }
  }

  async function submitReply(e: React.FormEvent) {
    e.preventDefault();
    const content = replyText.trim();
    if (!content || replyPending) return;

    setReplyPending(true);
    try {
      const res = await fetch(
        `/api/posts/${encodeURIComponent(post.id)}/comments`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content }),
        }
      );
      if (!res.ok) return;

      const data = await res.json().catch(() => null);
      if (data?.comment) {
        setComments((prev) => [...prev, data.comment]);
      }
      setCommentsCount((prev) => safeNum(data?.commentsCount, safeNum(prev, 0) + 1));
      setReplyText('');
    } finally {
      setReplyPending(false);
    }
  }

  return (
    <article className="border-b border-gray-200 px-4 py-3.5 transition hover:bg-gray-50/60">
      <div className="flex gap-3">
        <Link href={`/profile/${post.author.handle}`} className="shrink-0">
          {post.author.avatarUrl ? (
            <img
              src={post.author.avatarUrl}
              alt={authorLabel}
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500 text-sm font-bold text-white">
              {authorLabel.charAt(0).toUpperCase()}
            </div>
          )}
        </Link>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 text-sm leading-snug">
            <Link
              href={`/profile/${post.author.handle}`}
              className="truncate font-bold text-black hover:underline"
            >
              {authorLabel}
            </Link>
            <span className="truncate text-gray-500">@{post.author.handle}</span>
          </div>

          <p className="mt-1 whitespace-pre-wrap text-sm text-gray-900">
            {post.content}
          </p>

          <div className="mt-2.5 flex items-center gap-6 text-xs">
            <button
              type="button"
              onClick={openReplies}
              className="flex items-center gap-1.5 text-gray-500 transition hover:text-sky-600"
            >
              <MessageCircle className="h-4 w-4" />
              <span className="tabular-nums">{String(safeNum(commentsCount, 0))}</span>
            </button>

            <button
              type="button"
              onClick={handleLike}
              disabled={likePending}
              aria-pressed={liked}
              className={`flex items-center gap-1.5 transition ${
                liked
                  ? 'font-semibold text-red-600'
                  : 'text-gray-500 hover:text-red-600'
              }`}
            >
              <Heart
                className={`h-4 w-4 ${
                  liked ? 'fill-red-600 text-red-600' : 'fill-none text-current'
                }`}
              />
              <span className="tabular-nums">{String(safeNum(likesCount, 0))}</span>
            </button>
          </div>

          {replyOpen && (
            <div className="mt-3 space-y-2.5 border-t border-gray-100 pt-3">
              {comments.map((c) => {
                const cLabel = c.author.displayName || c.author.handle;
                return (
                  <div
                    key={c.id}
                    className="rounded-lg bg-gray-50 px-3 py-2 text-xs"
                  >
                    <span className="font-bold text-black">{cLabel}</span>{' '}
                    <span className="text-gray-500">@{c.author.handle}</span>
                    <p className="mt-0.5 text-gray-800">{c.content}</p>
                  </div>
                );
              })}

              <form onSubmit={submitReply} className="flex gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Post your reply..."
                  className="flex-1 rounded-full border border-gray-300 bg-white px-3.5 py-1.5 text-xs text-black focus:border-sky-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={replyPending || !replyText.trim()}
                  className="rounded-full bg-black px-4 py-1.5 text-xs font-bold text-white hover:bg-gray-800 disabled:opacity-50"
                >
                  Reply
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}