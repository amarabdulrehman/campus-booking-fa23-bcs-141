"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";

/**
 * A Client Component on purpose: reading the session in the layout on the server
 * would make every page dynamic and switch off SSG and ISR.
 */
export function Nav() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const role = session?.user.role;

  const links = [
    { href: "/resources", label: "Events" },
    ...(role === "student" ? [{ href: "/dashboard", label: "My bookings" }] : []),
    ...(role === "staff" ? [{ href: "/staff", label: "Staff desk" }] : []),
  ];

  return (
    <nav aria-label="Main" className="flex items-center gap-1" data-signed-in={session ? "" : undefined}>
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname.startsWith(href) ? "page" : undefined}
          className="flex min-h-11 items-center rounded-lg px-2.5 sm:px-3 font-medium whitespace-nowrap text-white/80 transition-colors hover:bg-white/10 hover:text-white aria-[current=page]:text-white aria-[current=page]:underline aria-[current=page]:decoration-gold aria-[current=page]:decoration-3 aria-[current=page]:underline-offset-8"
        >
          {label}
        </Link>
      ))}
      {session && (
        // signOut reloads the page, which also drops the previous user's cached bookings.
        <button type="button" className="btn btn-on-dark ml-1 px-3.5 sm:ml-2" onClick={() => signOut({ redirectTo: "/" })}>
          <LogOut aria-hidden className="size-4" />
          <span className="max-sm:sr-only">Sign out</span>
        </button>
      )}
      {status === "unauthenticated" && (
        <Link href="/login" className="btn btn-gold px-3.5 sm:ml-2 sm:px-4">
          Sign in
        </Link>
      )}
      {status === "loading" && <span className="ml-2 h-11 w-20" aria-hidden />}
    </nav>
  );
}
