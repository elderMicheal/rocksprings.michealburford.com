import { expect, test } from "@playwright/test";
test("homepage and geography work with publication and external requests blocked", async ({page, baseURL}) => {
  const origin = new URL(baseURL!).origin;
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    return url.origin !== origin || url.pathname === "/api/publication" ? route.abort() : route.continue();
  });
  await page.goto("/");
  await expect(page.locator(".series-hero")).toBeVisible();
  await expect(page.locator(".map-marker")).toHaveCount(16);
  await expect(page.locator(".library-empty")).toBeVisible();
  await page.goto("/read/jackies-window/part-1/chapter-01");
  await expect(page.locator(".reader-missing")).toBeVisible();
  await page.goto("/map");
  await expect(page.getByRole("heading",{name:"Rock Springs",level:1})).toBeVisible();
});
