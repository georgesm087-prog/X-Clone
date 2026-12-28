"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Home, Search, UserPlus, User } from "lucide-react";

interface NavUser {
  handle: string;
  displayName: string;
  avatarUrl?: string;
}

export default function NavBar({ user }: { user?: NavUser | null }) {
  const router = useRouter();
  const pathname = usePathname();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const navItems = [
    { href: "/home", label: "Home", icon: Home },
    { href: "/explore", label: "Explore", icon: Search },
    { href: "/follow", label: "Follow", icon: UserPlus },
    {
      href: user ? `/profile/${user.handle}` : "/login",
      label: "Profile",
      icon: User,
    },
  ];

  const initial =
    user?.displayName?.charAt(0).toUpperCase() ||
    user?.handle?.charAt(0).toUpperCase() ||
    "U";

  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 flex-col justify-between border-r border-gray-200 bg-white px-4 py-4 text-black">
      <div className="flex flex-col gap-2">

        <Link
          href="/home"
          className="mb-2 inline-flex h-12 w-12 items-center justify-center rounded-full transition hover:bg-gray-100"
          aria-label="Home"
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="h-7 w-7 fill-current"
          >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </Link>

        
        <nav className="flex flex-col gap-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive =
              pathname === href ||
              (href !== "/home" && pathname?.startsWith(href));

            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-4 rounded-full px-4 py-3 text-lg transition hover:bg-gray-100 ${
                  isActive ? "font-bold text-black" : "font-normal text-gray-800"
                }`}
              >
                <Icon
                  className="h-6 w-6"
                  strokeWidth={isActive ? 2.5 : 2}
                />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

     
        <Link
          href="/home"
          className="mt-4 w-full rounded-full bg-black py-3 text-center text-base font-bold text-white shadow transition hover:bg-gray-800"
        >
          Post
        </Link>
      </div>

      {user && (
        <div className="flex items-center justify-between gap-2 rounded-full p-2 transition hover:bg-gray-100">
          <Link
            href={`/profile/${user.handle}`}
            className="flex min-w-0 items-center gap-3"
          >
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.displayName}
                className="h-10 w-10 shrink-0 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-500 font-bold text-white">
                {initial}
              </div>
            )}
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-bold text-black">
                {user.displayName}
              </p>
              <p className="truncate text-xs text-gray-500">@{user.handle}</p>
            </div>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="shrink-0 rounded-full px-2 py-1 text-xs font-medium text-gray-600 transition hover:bg-gray-200 hover:text-black"
          >
            Log out
          </button>
        </div>
      )}
    </aside>
  );
}