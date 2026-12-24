const STUBS: Record<string, string> = {
  Talk: "bg-stub-talk",
  Workshop: "bg-stub-workshop",
  Career: "bg-stub-career",
  Community: "bg-stub-community",
  Showcase: "bg-stub-showcase",
};

/** Each kind of event has its own stub colour, so a list can be scanned by colour as well as text. */
export const stubColor = (category: string) => STUBS[category] ?? "bg-stub-talk";
