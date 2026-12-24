export const CATEGORIES = ["Talk", "Workshop", "Career", "Community", "Showcase"] as const;

const TONES: Record<string, string> = {
  Talk: "tone-talk",
  Workshop: "tone-workshop",
  Career: "tone-career",
  Community: "tone-community",
  Showcase: "tone-showcase",
};

/** Sets the ticket's inks (--tone, --tone-ink, --tone-light), so events can be told apart by colour as well as text. */
export const tone = (category: string) => TONES[category] ?? "tone-talk";
