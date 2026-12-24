import Link from "next/link";
import { stubColor } from "@/features/resources/stub";

// SSG: the same for everyone and needs no data, so it is built once and served from the CDN.
export const dynamic = "force-static";

const KINDS = ["Talk", "Workshop", "Career", "Community", "Showcase"];

const STEPS = [
  { title: "Find an event", text: "Search by title, venue or type. Every ticket shows how many seats are left." },
  { title: "Reserve up to five seats", text: "Your booking appears straight away. If the seats have just gone, you are told why." },
  { title: "Get confirmed", text: "Staff review each booking. Its status moves from pending to confirmed to completed." },
];

export default function HomePage() {
  return (
    <>
      <section className="ticket max-sm:block max-sm:[mask:none] sm:[--stub:15rem]">
        <div className="p-6 sm:p-10 lg:p-14">
          <h1 className="text-4xl leading-[1.05] sm:text-6xl">Your seat at every campus event</h1>
          <p className="text-muted mt-5 max-w-xl text-lg">
            Campus Booking lists the talks, workshops and fairs happening at CUI, and lets students reserve seats before
            they run out.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/resources" className="btn btn-primary">
              Browse events
            </Link>
            <Link href="/dashboard" className="btn btn-secondary">
              My bookings
            </Link>
          </div>
        </div>
        <ul className="ticket-stub items-stretch justify-stretch p-0 max-sm:border-t-2 max-sm:border-l-0" aria-label="Kinds of event">
          {KINDS.map((kind) => (
            <li key={kind} className={`${stubColor(kind)} flex flex-1`}>
              <Link
                href={`/resources?q=${kind}`}
                className="font-display flex min-h-11 w-full items-center self-stretch px-6 text-lg font-bold sm:text-xl underline-offset-4 hover:underline"
              >
                {kind}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how" className="mt-14">
        <h2 id="how" className="text-2xl sm:text-3xl">
          How booking works
        </h2>
        <ol className="mt-6 grid gap-8 md:grid-cols-3">
          {STEPS.map(({ title, text }, i) => (
            <li key={title} className="border-ink border-t-2 pt-4">
              <h3 className="text-xl">
                {i + 1}. {title}
              </h3>
              <p className="text-muted mt-2">{text}</p>
            </li>
          ))}
        </ol>
        <p className="mt-10">
          Working at the events desk?{" "}
          <Link href="/staff" className="link">
            Open the staff desk
          </Link>
        </p>
      </section>
    </>
  );
}
