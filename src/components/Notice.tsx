/** Centred message used by the empty, error, 403 and 404 states. */
export function Notice({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className="panel mx-auto max-w-xl py-10 text-center sm:py-14">
      <h1 className="text-3xl">{title}</h1>
      <p className="text-muted mx-auto mt-3 max-w-md">{children}</p>
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </section>
  );
}
