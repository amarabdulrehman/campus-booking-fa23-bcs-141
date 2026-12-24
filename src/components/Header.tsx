import Link from "next/link";
import { Nav } from "./Nav";

export function Header() {
  return (
    <header className="border-line bg-paper sticky top-0 z-10 border-b">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-4 py-2 sm:px-6">
        <Link href="/" className="font-display flex min-h-11 items-center text-xl font-bold tracking-tight">
          Campus Booking
        </Link>
        <Nav />
      </div>
    </header>
  );
}
