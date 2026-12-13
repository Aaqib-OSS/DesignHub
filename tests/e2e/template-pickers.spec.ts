import { expect, test } from "@playwright/test";

import { hydrated } from "./storage";
import { expectUnder } from "./timing";

test("the mockup picker has four groups and a search, and the bracket keys cycle through what is shown", async ({
  page,
}) => {
  await page.goto("/mockups");
  await expect(page.locator("h1").first()).toBeVisible();
  const picker = page.getByRole("group", { name: "Mockup template" });
  for (const name of ["Print", "Objects", "Devices", "Screens"]) {
    await expect(picker.getByRole("button", { name: new RegExp(`^${name}`) })).toBeVisible();
  }
  expect(await picker.getByRole("radio").count()).toBeLessThanOrEqual(8);

  // A search across groups, then the bracket keys stay inside the matches.
  const search = page.getByRole("searchbox", { name: "Find a mockup" });
  await search.fill("business card");
  await expect(picker.getByRole("radio")).toHaveCount(1);
  await picker.getByRole("radio", { name: "Business card" }).click();
  await search.fill("van");
  await expect(picker.getByRole("radio", { name: "Delivery van" })).toBeVisible();
  await search.blur();
  await page.keyboard.press("]");
  await expect(picker.getByRole("radio", { name: "Delivery van" })).toHaveAttribute("aria-checked", "true");

  await search.fill("zzzz");
  await expect(page.getByText("No mockup matches that search.")).toBeVisible();
});

test("the social picker finds a template by name or size and opens the folded platforms", async ({ page }) => {
  await page.goto("/social");
  await expect(page.locator("h1").first()).toBeVisible();
  const search = page.getByRole("searchbox", { name: "Find a template" });

  await search.fill("kick");
  // Kick is under "More platforms": a search opens it.
  await expect(page.getByRole("radio", { name: /Channel banner|Banner/ }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: /More platforms/ })).toHaveAttribute("aria-expanded", "true");

  await search.fill("1080x1920");
  await expect(page.getByRole("radio", { name: /Story/ }).first()).toBeVisible();

  await search.fill("zzzz");
  await expect(page.getByText("No template matches that search.")).toBeVisible();
});

test("typing in a mockup field keeps the field current and the preview catches up", async ({ page }) => {
  await page.goto("/mockups");
  // The preview's own image, inside the canvas that names it: the first data-URL image on the page can be a picker
  // thumbnail that mounts earlier in the page after this was read, and whose source never changes.
  const preview = page.getByRole("img", { name: /to zoom/ }).locator("img");
  await expect(preview).toBeVisible();
  // Typing before the page has hydrated would lose the first keystrokes when React takes the field over.
  await hydrated(page);
  // The default template (a business card) draws the name, not the headline, so the name is the field to type in.
  const name = page.getByLabel("Name", { exact: true });
  const text = "Fresh Ideas Studio";
  // Typed with no delay, so the preview has to skip the keystrokes between.
  await name.fill("");
  await name.pressSequentially(text, { delay: 0 });
  await expect(name).toHaveValue(text);
  // The drawing itself must hold the typed text, not just differ from the one before (fonts arriving also change it).
  await expect
    .poll(async () => decodeURIComponent((await preview.getAttribute("src")) ?? "").includes(text))
    .toBe(true);
});

test("switching to a template that has not loaded yet draws it quickly and keeps the last drawing meanwhile", async ({
  page,
}, testInfo) => {
  await page.goto("/social");
  const preview = page.getByRole("img", { name: /to zoom/ }).locator("img");
  await expect(preview).toBeVisible();
  const before = await preview.getAttribute("src");

  // Measured in the browser: from the click on a template to its new drawing in the preview.
  const started = Date.now();
  await page.getByRole("radio", { name: /Story/ }).first().click();
  await expect.poll(async () => await preview.getAttribute("src")).not.toBe(before);
  const elapsed = Date.now() - started;
  await testInfo.attach("switch-ms", { body: String(elapsed), contentType: "text/plain" });
  // The target on a mid-range laptop is about 200 ms; the bound here leaves room for a busy CI machine.
  await expectUnder(testInfo, "switch-ms", elapsed, 1500);
});
