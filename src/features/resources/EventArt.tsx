import { round, seededRandom } from "@/lib/random";
import { tone } from "./tone";

const W = 400;
const H = 240;

type Random = () => number;

/**
 * The picture on a ticket, drawn from the event's own ID: one pattern per kind of
 * event, varied so no two events look the same. It is plain SVG from the server,
 * so there are no images to download and no JavaScript.
 */
export function EventArt({ category, seed, className = "" }: { category: string; seed: string; className?: string }) {
  const Pattern = PATTERNS[category] ?? Waves;
  return (
    <div aria-hidden className={`${tone(category)} grain relative overflow-hidden bg-(--tone) ${className}`}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
        <Pattern random={seededRandom(seed)} />
      </svg>
    </div>
  );
}

const INK = "var(--tone-ink)";
const LIGHT = "var(--tone-light)";

/** Talk: sound travelling out from a speaker. */
function Waves({ random }: { random: Random }) {
  const x = round(W * (0.55 + random() * 0.5));
  const y = round(H * (0.35 + random() * 0.7));
  const gap = round(22 + random() * 8);
  return (
    <g fill="none" strokeWidth={round(gap * 0.5)}>
      {Array.from({ length: 16 }, (_, i) => (
        <circle key={i} cx={x} cy={y} r={round(gap * (i + 1.2))} stroke={i % 4 === 1 ? LIGHT : INK} />
      ))}
      <circle cx={x} cy={y} r={round(gap * 0.6)} fill={LIGHT} stroke="none" />
    </g>
  );
}

/** Workshop: parts that fit together. */
function Tiles({ random }: { random: Random }) {
  const size = 80;
  const quarter = [
    (x: number, y: number) => `M${x} ${y}h${size}a${size} ${size} 0 0 1-${size} ${size}z`,
    (x: number, y: number) => `M${x + size} ${y}v${size}a${size} ${size} 0 0 1-${size}-${size}z`,
    (x: number, y: number) => `M${x + size} ${y + size}h-${size}a${size} ${size} 0 0 1 ${size}-${size}z`,
    (x: number, y: number) => `M${x} ${y + size}v-${size}a${size} ${size} 0 0 1 ${size} ${size}z`,
  ];
  return Array.from({ length: (W / size) * (H / size) }, (_, i) => {
    const x = (i % (W / size)) * size;
    const y = Math.floor(i / (W / size)) * size;
    const pick = random();
    if (pick < 0.12) return <circle key={i} cx={x + size / 2} cy={y + size / 2} r={size * 0.3} fill={INK} />;
    return <path key={i} strokeWidth="0.6" stroke={pick < 0.36 ? LIGHT : INK} d={quarter[Math.floor(random() * 4)](x, y)} fill={pick < 0.36 ? LIGHT : INK} />;
  });
}

/** Career: steps going up. */
function Steps({ random }: { random: Random }) {
  const count = 8 + Math.floor(random() * 4);
  const width = W / count;
  const light = 2 + Math.floor(random() * (count - 3));
  return Array.from({ length: count }, (_, i) => {
    const height = round(H * (0.14 + (0.8 * i) / count + random() * 0.09));
    return (
      <path
        key={i}
        d={`M${round(i * width + 3)} ${H}V${round(H - height + width / 2)}a${round(width / 2 - 3)} ${round(width / 2 - 3)} 0 0 1 ${round(width - 6)} 0V${H}z`}
        fill={i === light ? LIGHT : INK}
      />
    );
  });
}

/** Community: a crowd seen from the back row. */
function Crowd({ random }: { random: Random }) {
  const r = 34;
  return Array.from({ length: 5 }, (_, row) =>
    Array.from({ length: 8 }, (_, i) => {
      const x = i * r * 1.9 + (row % 2) * r * 0.95 - r * 0.6;
      const y = 62 + row * 46;
      return (
        <g key={`${row}-${i}`}>
          <circle cx={round(x)} cy={y} r={r + 5} fill="var(--tone)" />
          <circle cx={round(x)} cy={y} r={r} fill={random() < 0.18 ? LIGHT : INK} />
          <circle cx={round(x)} cy={y + 9} r={r * 0.52} fill="var(--tone)" />
        </g>
      );
    }),
  );
}

/** Showcase: spotlights over a stage. */
function Rays({ random }: { random: Random }) {
  const x = round(W * (0.25 + random() * 0.5));
  const y = round(H * (0.85 + random() * 0.2));
  const count = 13 + Math.floor(random() * 5);
  const turn = random();
  const point = (n: number) => {
    const angle = ((n + turn) / count) * Math.PI * 2;
    return `${round(x + Math.cos(angle) * 600)} ${round(y + Math.sin(angle) * 600)}`;
  };
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <path key={i} d={`M${x} ${y}L${point(i)}L${point(i + 0.5)}z`} fill={i % 5 === 2 ? LIGHT : INK} />
      ))}
      <circle cx={x} cy={y} r="62" fill="var(--tone)" />
      <circle cx={x} cy={y} r="44" fill={LIGHT} />
    </>
  );
}

const PATTERNS: Record<string, (props: { random: Random }) => React.ReactNode> = {
  Talk: Waves,
  Workshop: Tiles,
  Career: Steps,
  Community: Crowd,
  Showcase: Rays,
};
