import { expect, test, type Locator, type Page } from "@playwright/test";

import { saved } from "./storage";

/** Whether the whole element is inside the first viewport, with no scrolling. */
async function inFirstScreen(page: Page, locator: Locator): Promise<boolean> {
  const box = await locator.boundingBox();
  const size = page.viewportSize();
  if (!box || !size) return false;
  return box.y >= 0 && box.y + box.height <= size.height && box.x >= 0 && box.x + box.width <= size.width;
}

const firstScreens = [
  { name: "a laptop", width: 1280, height: 800 },
  { name: "a phone", width: 390, height: 844 },
];

for (const { name, width, height } of firstScreens) {
  test(`the first screen on ${name} (${width}x${height}) is the title, one search and the studio chooser`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1 })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    // What a first visit needs is on screen: the title, the one search field, the chooser and its first goal.
    expect(await inFirstScreen(page, main.getByRole("heading", { level: 1 }))).toBe(true);
    expect(await inFirstScreen(page, main.getByRole("searchbox"))).toBe(true);
    expect(await inFirstScreen(page, main.getByRole("heading", { name: "What do you want to make?" }))).toBe(true);
    expect(await inFirstScreen(page, page.locator("a[data-goal]").first())).toBe(true);
    await expect(main.getByRole("searchbox")).toHaveCount(1);

    // The version badge, the figures and the two competing calls to action are gone from the first screen.
    await expect(main.locator("dl")).toHaveCount(0);
    await expect(main.getByRole("link", { name: "Start designing" })).toHaveCount(0);
    await expect(main.getByRole("link", { name: "Star on GitHub", exact: true }).first()).not.toBeInViewport();
    await expect(main.getByText(/MIT licensed/).first()).not.toBeInViewport();

    // The highlights and the closing call to action start below the fold,.
    const principles = main.getByRole("heading", { name: /Built like the tools/ });
    const below = await principles.evaluate((element) => element.getBoundingClientRect().top);
    expect(below).toBeGreaterThanOrEqual(height);

    if (width >= 1024) {
      // On a laptop every goal and the way to every studio fit on the first screen too.
      const goals = page.locator("a[data-goal]");
      expect(await goals.count()).toBe(8);
      for (let index = 0; index < 8; index++) expect(await inFirstScreen(page, goals.nth(index))).toBe(true);
      expect(await inFirstScreen(page, page.locator("summary", { hasText: /All \d+ studios/ }))).toBe(true);
    }
  });
}

test("a first visit has the chooser's top slot reserved, so a returning person's link moves nothing", async ({
  page,
}) => {
  await page.goto("/");
  const heading = page.getByRole("heading", { name: "What do you want to make?" });
  await expect(heading).toBeVisible();
  const before = await heading.evaluate((element) => element.getBoundingClientRect().top);

  await page.goto("/colors");
  await saved(page, "designhub:nav", "colors");
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Continue in the Color Studio" })).toBeVisible();
  const after = await heading.evaluate((element) => element.getBoundingClientRect().top);
  expect(after).toBe(before);
});

test("a first visit shows no continue link, but returning from a studio links back to it", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "What do you want to make?" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Continue in/ })).toHaveCount(0);

  await page.goto("/colors");
  await saved(page, "designhub:nav", "colors");

  await page.goto("/");
  const continueLink = page.getByRole("link", { name: "Continue in the Color Studio" });
  await expect(continueLink).toBeVisible();
  await continueLink.click();
  await expect(page).toHaveURL(/\/colors$/);
});

test("a returning person sees four goals, the ones they use first, and can show all", async ({ page }) => {
  await page.goto("/typography");
  await saved(page, "designhub:nav", "typography");
  await page.goto("/");
  const goals = page.locator("a[data-goal]");
  await expect(goals).toHaveCount(4);
  await expect(goals.first()).toHaveAttribute("data-goal", "fonts");
  const more = page.getByRole("button", { name: "Show all goals" });
  await expect(more).toHaveAttribute("aria-expanded", "false");
  await more.click();
  await expect(goals).toHaveCount(8);
  await expect(page.getByRole("button", { name: "Show fewer goals" })).toHaveAttribute("aria-expanded", "true");
});

test("the home page asks what to make, links each goal, and keeps every studio one click away", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "What do you want to make?" })).toBeVisible();

  const goals = page.getByRole("region", { name: "What do you want to make?" }).getByRole("link");
  expect(await goals.count()).toBe(8);
  for (const href of await goals.evaluateAll((links) => links.map((link) => link.getAttribute("href")))) {
    const response = await page.request.get(href!);
    expect(response.status(), href!).toBe(200);
  }

  // The full list is folded, and opens with the keyboard.
  const all = page.locator("summary", { hasText: /All \d+ studios/ });
  await expect(page.getByRole("link", { name: /Export Engine/ }).first()).toBeAttached();
  await all.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("details[open]")).toHaveCount(1);
  await page
    .getByRole("link", { name: /Accessibility Lab/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/accessibility$/);
});

test("only the active language's messages are downloaded", async ({ page }) => {
  const bodies: string[] = [];
  page.on("response", async (response) => {
    if (!response.url().includes("/_next/static/chunks/")) return;
    bodies.push(await response.text().catch(() => ""));
  });
  const SPANISH = "Estudio de marca";
  const FRENCH = "Studio de marque";

  await page.goto("/");
  await expect(page.locator("h1").first()).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(bodies.some((body) => body.includes(SPANISH))).toBe(false);
  expect(bodies.some((body) => body.includes(FRENCH))).toBe(false);

  await page.evaluate(() => window.localStorage.setItem("designhub:locale", "es"));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect.poll(() => bodies.some((body) => body.includes(SPANISH))).toBe(true);
  expect(bodies.some((body) => body.includes(FRENCH))).toBe(false);
});

test("the studio chooser is one tab stop and the arrow keys move across it", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1").first()).toBeVisible();
  const goals = page.locator("a[data-goal]");
  const count = await goals.count();
  expect(count).toBeGreaterThan(3);
  expect(await page.locator('a[data-goal][tabindex="0"]').count()).toBe(1);

  const focusedGoal = () => page.evaluate(() => document.activeElement?.getAttribute("data-goal") ?? "");
  await goals.first().focus();
  const first = await focusedGoal();
  await page.keyboard.press("ArrowRight");
  const second = await focusedGoal();
  expect(second).not.toBe(first);
  await page.keyboard.press("ArrowLeft");
  expect(await focusedGoal()).toBe(first);
  await page.keyboard.press("End");
  expect(await focusedGoal()).toBe(await goals.last().getAttribute("data-goal"));
  await page.keyboard.press("Home");
  expect(await focusedGoal()).toBe(first);
  // A move past the start stays put, and Enter opens the goal like any link.
  await page.keyboard.press("ArrowLeft");
  expect(await focusedGoal()).toBe(first);
  await page.keyboard.press("ArrowDown");
  const below = await focusedGoal();
  expect(below).not.toBe(first);
  await page.keyboard.press("ArrowUp");
  expect(await focusedGoal()).toBe(first);
  await page.keyboard.press("Enter");
  await expect(page).not.toHaveURL(/\/$/, { timeout: 20_000 });
});
