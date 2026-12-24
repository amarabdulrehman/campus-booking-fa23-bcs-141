import { EventArt } from "@/features/resources/EventArt";

type Props = {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  /** The HTTP status, printed on the stub. The title says it too, for people who cannot see the stub. */
  code?: string;
};

/** A spent ticket: the full-page message for the 403, 404 and error states. */
export function Notice({ title, children, action, code }: Props) {
  return (
    <div className="page">
      <section className="ticket-shadow mx-auto max-w-3xl">
        <div className="ticket max-md:block max-md:[mask:none] md:[--stub:15rem]">
          <div className="p-6 sm:p-10">
            <h1 className="text-3xl sm:text-4xl">{title}</h1>
            <p className="text-muted mt-3 max-w-md text-lg">{children}</p>
            {action && <div className="mt-8 flex flex-wrap gap-3">{action}</div>}
          </div>
          <div aria-hidden className="tone-community relative grid min-h-40 place-items-center max-md:-order-1">
            <EventArt category="Community" seed={title} className="size-full" />
            {code && (
              <span className="font-display absolute rounded-xl bg-(--tone-light) px-5 py-2 text-5xl font-bold text-(--tone-ink)">{code}</span>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
