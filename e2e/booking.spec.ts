import { expect, test, type Page } from "@playwright/test";

async function signIn(page: Page, username: string) {
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password", { exact: true }).fill("pass1234");
  await page.getByRole("main").getByRole("button", { name: "Sign in" }).click();
}

const bookings = (page: Page) => page.getByRole("list", { name: "Your bookings" }).getByRole("listitem");

test("student1 logs in, creates a booking and sees it in the list", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login\?callbackUrl=/); // protected by middleware
  await signIn(page, "student1");
  await expect(page.getByRole("heading", { name: "My bookings" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "No bookings yet" })).toBeVisible();

  await page.getByLabel("Event", { exact: true }).selectOption({ label: "AI Workshop (9 left)" });
  await page.getByLabel("Seats", { exact: true }).fill("2");
  await page.getByRole("button", { name: "Reserve" }).click();

  const booking = bookings(page).filter({ hasText: "AI Workshop" });
  await expect(booking).toContainText("2 seats");
  await expect(booking).toContainText("pending"); // saved by the API, no longer optimistic

  await page.reload();
  await expect(booking).toHaveCount(1);
});

test("a booking the API refuses is rolled back and its 409 message is shown", async ({ page }) => {
  await page.goto("/login?callbackUrl=/dashboard?event=evt_207");
  await signIn(page, "student2");
  await expect(page.getByLabel("Event", { exact: true })).toHaveValue("evt_207");

  // Hold the request back so the optimistic row can be seen before the answer arrives.
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/api/bookings", async (route) => {
    if (route.request().method() === "POST") await held;
    await route.continue();
  });

  await page.getByLabel("Seats", { exact: true }).fill("3");
  await page.getByRole("button", { name: "Reserve" }).click();
  await expect(bookings(page).filter({ hasText: "Final Year Project Expo" })).toContainText("Saving…");

  release();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("No seats left for a booking of 3: only 2 available");
  await expect(bookings(page)).toHaveCount(0);
});

test("only staff can open the staff desk, and they can confirm and cancel a booking", async ({ page }) => {
  await page.goto("/login");
  await signIn(page, "student1");
  await expect(page).toHaveURL(/\/dashboard/);
  const refused = await page.goto("/staff");
  expect(refused?.status()).toBe(403);
  await expect(page.getByRole("heading", { name: /this page is for staff/ })).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).click();
  await page.getByRole("link", { name: "Sign in" }).click();
  await signIn(page, "staff1");
  await expect(page).toHaveURL(/\/staff/);
  await page.getByRole("button", { name: /^Confirm Student One/ }).click();
  const reservations = page.getByRole("list", { name: "All reservations" });
  await expect(reservations).toContainText("confirmed");

  await page.getByRole("button", { name: /^Cancel Student One/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Keep booking" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(reservations).toContainText("confirmed");

  await page.getByRole("button", { name: /^Cancel Student One/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Cancel booking" }).click();
  await expect(reservations).toContainText("cancelled");
  await page.getByRole("button", { name: /^confirmed/ }).click();
  await expect(page.getByText("No reservations match.")).toBeVisible();
});
