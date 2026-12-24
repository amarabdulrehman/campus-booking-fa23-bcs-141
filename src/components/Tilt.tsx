"use client";

import { useRef } from "react";

const MAX_DEGREES = 7;

/**
 * Leans its content towards the mouse, like a ticket held in the hand. It only answers a
 * mouse: touch screens and people who ask for less motion see the content standing still.
 * The interaction is adapted from https://21st.dev/@larsen66/components/admit-one-ticket
 */
export function Tilt({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  function lean(e: React.PointerEvent<HTMLDivElement>) {
    if (!ref.current || e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width - 0.5;
    const y = (e.clientY - box.top) / box.height - 0.5;
    ref.current.style.transform = `rotateX(${-y * 2 * MAX_DEGREES}deg) rotateY(${x * 2 * MAX_DEGREES}deg)`;
  }

  return (
    <div className={`perspective-[1200px] ${className ?? ""}`} onPointerMove={lean} onPointerLeave={() => ref.current?.style.removeProperty("transform")}>
      <div ref={ref} className="ease-settle size-full transition-transform duration-300">
        {children}
      </div>
    </div>
  );
}
