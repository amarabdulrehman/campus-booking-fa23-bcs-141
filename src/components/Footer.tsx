import { STUDENT } from "@/lib/student";

export function Footer() {
  return (
    <footer className="bg-ink text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-baseline justify-between gap-x-8 gap-y-1 px-4 py-6 sm:px-6">
        <p className="font-semibold">
          {STUDENT.name} · {STUDENT.regNo}
        </p>
        <p className="text-sm text-white/75">{STUDENT.course} · Lab Final</p>
      </div>
    </footer>
  );
}
