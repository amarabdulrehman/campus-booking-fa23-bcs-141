import { STUDENT } from "@/lib/student";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-pine-deep text-white">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-4 py-8">
        <div className="flex items-center gap-4">
          <Logo className="h-9 w-auto shrink-0" />
          <div>
            <p className="font-display text-lg leading-tight font-bold">{STUDENT.name}</p>
            <p className="mt-0.5 font-medium text-white/80">{STUDENT.regNo}</p>
          </div>
        </div>
        <p className="text-sm text-white/75">{STUDENT.course} · Lab Final</p>
      </div>
    </footer>
  );
}
