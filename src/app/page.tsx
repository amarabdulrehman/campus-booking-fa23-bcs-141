import { ArrowRight, Search } from "lucide-react";
import Link from "next/link";
import { Tilt } from "@/components/Tilt";
import { StatusBadge } from "@/features/bookings/StatusBadge";
import { EventArt } from "@/features/resources/EventArt";
import { SeatMap } from "@/features/resources/SeatMap";
import { tone } from "@/features/resources/tone";

// SSG: the same for everyone and needs no data, so it is built once and served from the CDN.
export const dynamic = "force-static";

/** One ticket per kind of event, with how each one lies on the table. */
const DECK = [
  { kind: "Talk", x: "1.5rem", turn: "-6deg" },
  { kind: "Workshop", x: "4.5rem", turn: "3deg" },
  { kind: "Career", x: "0.5rem", turn: "-3deg" },
  { kind: "Showcase", x: "3.5rem", turn: "5deg" },
  { kind: "Community", x: "1rem", turn: "-2deg" },
];

export default function HomePage() {
  return (
    <>
      <section className="on-dark bg-pine-deep overflow-hidden text-white">
        <div className="wrap grid items-center gap-x-10 gap-y-4 pt-10 pb-16 sm:pt-16 sm:pb-24 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <h1 className="text-[clamp(2.9rem,7.2vw,5.6rem)] leading-[0.95] tracking-[-0.035em]">
              Your seat at every <span className="text-gold">campus event</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg text-white/80 sm:text-xl">
              Campus Booking lists the talks, workshops and fairs happening at CUI, and lets students reserve seats before
              they run out.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/resources" className="btn btn-gold min-h-13 px-6 text-base">
                Browse events
                <ArrowRight aria-hidden className="size-4" />
              </Link>
              <Link href="/dashboard" className="btn btn-on-dark min-h-13 px-6 text-base">
                My bookings
              </Link>
            </div>
          </div>

          <Tilt className="h-[27rem] [--step:4.4rem] sm:h-[33rem] sm:[--step:5.6rem]">
            <ul className="deck relative mx-auto h-full max-w-sm sm:max-w-md" aria-label="Kinds of event">
              {DECK.map(({ kind, x, turn }, i) => (
                <li
                  key={kind}
                  className="absolute top-8 left-0"
                  style={{ "--i": i, "--x": x, "--y": `calc(${i} * var(--step))`, "--r": turn } as React.CSSProperties}
                >
                  <KindTicket kind={kind} />
                </li>
              ))}
            </ul>
          </Tilt>
        </div>
      </section>

      <section aria-labelledby="how" className="wrap py-16 sm:py-24">
        <h2 id="how" className="text-4xl sm:text-5xl">
          How booking works
        </h2>
        <ol className="ticket-shadow ticket-strip mt-8 grid md:grid-cols-3">
          <Step
            title="Find an event"
            text="Search by title, venue or type. Every ticket shows how many seats are left."
            picture={
              <span className="border-muted/50 bg-paper flex h-12 w-full max-w-60 items-center gap-3 rounded-lg border px-4 text-lg">
                <Search className="text-muted size-5" />
                Workshop
              </span>
            }
          />
          <Step
            title="Reserve up to five seats"
            text="Your booking appears straight away. If the seats have just gone, you are told why."
            picture={<SeatMap capacity={72} available={31} selected={3} className="text-pine-deep h-full w-auto [--seat-free:#b9c9c3] [--seat-selected:#f0a500]" />}
          />
          <Step
            title="Get confirmed"
            text="Staff review each booking, and its status moves forward until the event is done."
            picture={
              <span className="flex flex-col items-start gap-2">
                <StatusBadge status="pending" />
                <span className="ml-8">
                  <StatusBadge status="confirmed" />
                </span>
                <span className="ml-16">
                  <StatusBadge status="completed" />
                </span>
              </span>
            }
          />
        </ol>
        <p className="mt-10 text-lg">
          Working at the events desk?{" "}
          <Link href="/staff" className="link">
            Open the staff desk
          </Link>
        </p>
      </section>
    </>
  );
}

function KindTicket({ kind }: { kind: string }) {
  return (
    <Link href={`/resources?q=${kind}`} className={`${tone(kind)} ticket-shadow block w-72 rounded-2xl sm:w-96`}>
      <span className="ticket h-36 bg-(--tone) text-(--tone-ink) [--stub:4rem] sm:h-44">
        <span className="flex min-w-0 flex-col">
          <span className="font-display px-5 pt-3 pb-2 text-2xl leading-none font-bold tracking-tight sm:pt-4 sm:pb-3 sm:text-4xl">{kind}</span>
          <EventArt category={kind} seed={`deck-${kind}`} className="flex-1" />
        </span>
        <span
          aria-hidden
          className="font-display grid place-items-center border-l-2 border-dashed border-(--tone-ink)/50 bg-(--tone-light) text-lg font-bold [writing-mode:vertical-rl] sm:text-xl"
        >
          Admit one
        </span>
      </span>
    </Link>
  );
}

/** A third of one long ticket. */
function Step({ title, text, picture }: { title: string; text: string; picture: React.ReactNode }) {
  return (
    <li className="bg-paper border-line p-6 not-last:border-dashed not-last:max-md:border-b-2 first:rounded-t-2xl last:rounded-b-2xl md:p-8 md:not-last:border-r-2 md:first:rounded-l-2xl md:first:rounded-tr-none md:last:rounded-r-2xl md:last:rounded-bl-none">
      <div aria-hidden className="bg-desk grid h-44 place-items-center rounded-xl p-5">
        {picture}
      </div>
      <h3 className="mt-6 text-2xl">{title}</h3>
      <p className="text-muted mt-2">{text}</p>
    </li>
  );
}
