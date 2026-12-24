import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Every page is checked on a desktop and a phone, against WCAG 2.2 A and AA. */
const SCREENS = [
  { name: "desktop", viewport: { width: 1280, height: 860 } },
  { name: "phone", viewport: { width: 320, height: 700 } },
];

async function check(page: Page, path: string) {
  await page.goto(path, { waitUntil: "networkidle" });
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  const problems = violations.flatMap(({ id, nodes }) => nodes.map(({ target }) => `${path} ${id}: ${target}`));
  expect.soft(problems).toEqual([]);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect.soft(overflow, `${path} scrolls sideways`).toBeLessThanOrEqual(0);
}

for (const { name, viewport } of SCREENS) {
  test.describe(name, () => {
    test.use({ viewport, reducedMotion: "reduce" });

    test("public pages are accessible and fit the screen", async ({ page }) => {
      for (const path of ["/", "/resources", "/resources?q=zzz", "/resources/evt_205", "/resources/evt_204", "/resources/unknown", "/login"]) {
        await check(page, path);
      }
    });

    for (const [username, paths] of [
      ["student1", ["/dashboard?event=evt_206", "/forbidden"]],
      ["staff1", ["/staff"]],
    ] as const) {
      test(`${username}'s pages are accessible and fit the screen`, async ({ page }) => {
        await page.goto("/login");
        await page.getByRole("button", { name: username }).click();
        await page.getByRole("main").getByRole("button", { name: "Sign in" }).click();
        await page.waitForURL(/dashboard|staff/);
        for (const path of paths) await check(page, path);
      });
    }
  });
}
