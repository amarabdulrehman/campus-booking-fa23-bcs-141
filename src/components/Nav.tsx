"use client";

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
    <nav aria-label="Main" className="-ml-3 flex flex-wrap items-center gap-x-1">
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname.startsWith(href) ? "page" : undefined}
          className="aria-[current=page]:text-pine hover:text-pine flex min-h-11 items-center px-3 font-medium underline-offset-8 aria-[current=page]:underline aria-[current=page]:decoration-2"
        >
          {label}
        </Link>
      ))}
      {status === "authenticated" && (
        // signOut reloads the page, which also drops the previous user's cached bookings.
        <button type="button" className="btn btn-secondary ml-2 px-4" onClick={() => signOut({ redirectTo: "/" })}>
          Sign out
        </button>
      )}
      {status === "unauthenticated" && (
        <Link href="/login" className="btn btn-primary ml-2 px-4">
          Sign in
        </Link>
      )}
      {status === "loading" && <span className="ml-2 h-11 w-24" aria-hidden />}
    </nav>
  );
}
