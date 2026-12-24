// The time zone is fixed so the server and every browser print the same text.
const timeZone = "Asia/Karachi";

const dateFormat = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone });
const timeFormat = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone });

export const formatDate = (iso: string) => dateFormat.format(new Date(iso));
export const formatTime = (iso: string) => timeFormat.format(new Date(iso));

export const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;
