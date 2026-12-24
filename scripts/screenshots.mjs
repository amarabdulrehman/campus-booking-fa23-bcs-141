// Takes the submission screenshots from a running site.
//   node scripts/screenshots.mjs https://the-live-site.vercel.app
import { chromium } from "@playwright/test";
import { mkdirSync } from "node:fs";

const base = (process.argv[2] ?? "http://localhost:3001").replace(/\/$/, "");
const out = process.argv[3] ?? "evidence/screenshots";
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const newPage = async (options) => (await browser.newContext({ baseURL: base, ...options })).newPage();
const desktop = { viewport: { width: 1280, height: 860 } };
const mobile = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

const shot = async (page, name) => {
  // From the top, so the sticky header is in place, and once every animation has finished.
  await page.evaluate(async () => {
    scrollTo(0, 0);
    await document.fonts.ready;
  });
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: true });
  console.log(name);
};
const open = async (page, path, name) => {
  await page.goto(path, { waitUntil: "networkidle" });
  await shot(page, name);
};
const signIn = async (page, username, path) => {
  await page.goto(`/login?callbackUrl=${encodeURIComponent(path)}`);
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password", { exact: true }).fill("pass1234");
  await page.getByRole("main").getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(`**${path}`);
  await page.waitForLoadState("networkidle");
};
const reserve = async (page, seats) => {
  await page.getByLabel("Seats", { exact: true }).fill(seats);
  await page.getByRole("button", { name: "Reserve" }).click();
};

const visitor = await newPage(desktop);
await open(visitor, "/", "01-home");
await open(visitor, "/resources", "02-events");
await open(visitor, "/resources?q=workshop", "03-events-search");
await open(visitor, "/resources/evt_205", "04-event-detail");
await open(visitor, "/resources/unknown-id", "05-custom-404");
await open(visitor, "/login", "06-login");

const student = await newPage(desktop);
await signIn(student, "student1", "/dashboard?event=evt_208");
let release;
const held = new Promise((resolve) => (release = resolve));
await student.route("**/api/bookings", async (route) => {
  if (route.request().method() === "POST") await held;
  await route.continue();
});
await reserve(student, "1");
await student.getByText("Saving…").waitFor();
await shot(student, "07-optimistic-booking");
release();
await student.getByText(/^Reserved 1 seat/).waitFor();
await student.waitForLoadState("networkidle");
await shot(student, "08-booking-created");

await student.getByLabel("Event", { exact: true }).selectOption("evt_204");
await reserve(student, "1");
await student.getByText("Booking not made").waitFor();
await student.waitForLoadState("networkidle");
await shot(student, "09-conflict-409");

await student.getByLabel("Event", { exact: true }).selectOption("");
await reserve(student, "");
await shot(student, "10-validation");
await open(student, "/staff", "11-staff-page-refused-403");

const staff = await newPage(desktop);
await signIn(staff, "staff1", "/staff");
await shot(staff, "12-staff-desk");

const phone = await newPage(mobile);
await open(phone, "/", "13-mobile-home");
await open(phone, "/resources", "14-mobile-events");
await open(phone, "/resources/evt_207", "15-mobile-event");
await signIn(phone, "student1", "/dashboard");
await shot(phone, "16-mobile-dashboard");
await open(visitor, "/api/health", "17-health-check");

for (const [name, page] of Object.entries({ visitor, student, staff, phone })) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (overflow > 0) console.warn(`${name}: page is ${overflow}px too wide`);
}
await browser.close();
