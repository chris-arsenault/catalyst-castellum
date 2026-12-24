import { expect, test } from "@playwright/test";

test("the Frontier Arcana card and installed game use the published folder", async ({
  page,
  request,
}) => {
  await page.goto("./");
  await expect(page).toHaveTitle("Catalyst Castellum");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /rising/);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    "Catalyst Castellum"
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "./works/castellum.webp"
  );
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "./works/valve.svg");
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "./manifest.webmanifest"
  );
  await expect(page.locator(".back-to-town")).toHaveAttribute(
    "href",
    "https://frontierarcana.com/"
  );
  await expect(page.getByTestId("debug-start-game")).toHaveCount(0);

  const [icon, image, manifest] = await Promise.all([
    request.get("./works/valve.svg"),
    request.get("./works/castellum.webp"),
    request.get("./manifest.webmanifest"),
  ]);
  expect(icon.headers()["content-type"]).toContain("image/svg+xml");
  expect(image.headers()["content-type"]).toContain("image/webp");
  await expect(manifest.json()).resolves.toMatchObject({
    name: "Catalyst Castellum",
    theme_color: "#103e43",
    start_url: "./",
    scope: "./",
    icons: [{ src: "./works/valve.svg" }],
  });
});
