import Link from "next/link";
import { Logo } from "./Logo";
import { Nav } from "./Nav";

export function Header() {
  return (
    <header className="on-dark group/header bg-pine-deep sticky top-0 z-20 text-white">
      <div className="wrap flex min-h-16 items-center justify-between gap-x-2 sm:gap-x-4">
        <Link href="/" className="font-display flex min-h-11 items-center gap-2 text-lg font-bold tracking-tight whitespace-nowrap sm:text-xl">
          <Logo className="h-6 w-auto" />
          {/* A phone needs this width for the links: always when signed in, and signed out if it is very narrow. The name stays available to screen readers. */}
          <span className="max-[23.5rem]:sr-only max-sm:group-has-[[data-signed-in]]/header:sr-only">Campus Booking</span>
        </Link>
        <Nav />
      </div>
    </header>
  );
}
