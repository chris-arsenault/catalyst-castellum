import { expect, test } from "@playwright/test";

const gameUrl = "https://frontierarcana.com/catalyst-castellum/";
const coverUrl = new URL("works/cover.webp", gameUrl).href;

test("the Frontier Arcana storefront and shared links describe the game", async ({ page }) => {
  await page.goto("./");
  const description =
    (await page.locator('meta[name="description"]').getAttribute("content")) ?? "";
  expect(description).toContain("tower defense");
  expect(description.length).toBeLessThanOrEqual(200);
  await expect(page).toHaveTitle("Catalyst Castellum");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", gameUrl);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", gameUrl);

  // Main-Town reads this exact key and moves the text and Enter link out of view.
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(0);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image"
  );
  for (const [attribute, prefix, image] of [
    ["property", "og", "og:image:url"],
    ["name", "twitter", "twitter:image"],
  ] as const) {
    const meta = (key: string) => page.locator(`meta[${attribute}="${key}"]`);
    await expect(meta(`${prefix}:title`)).toHaveAttribute("content", "Catalyst Castellum");
    await expect(meta(`${prefix}:description`)).toHaveAttribute("content", description);
    await expect(meta(image)).toHaveAttribute("content", coverUrl);
    await expect(meta(`${prefix}:image:alt`)).toHaveAttribute("content", /Castellum/);
  }
  const dimensions = await page.evaluate(async () => {
    const image = new Image();
    image.src = "./works/cover.webp";
    await image.decode();
    return [image.naturalWidth, image.naturalHeight];
  });
  await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute(
    "content",
    String(dimensions[0])
  );
  await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute(
    "content",
    String(dimensions[1])
  );
});

test("the installed game stays inside the published folder", async ({ page, request }) => {
  await page.goto("./");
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

  const [icon, manifest] = await Promise.all([
    request.get("./works/valve.svg"),
    request.get("./manifest.webmanifest"),
  ]);
  expect(icon.headers()["content-type"]).toContain("image/svg+xml");
  await expect(manifest.json()).resolves.toMatchObject({
    name: "Catalyst Castellum",
    description: await page.locator('meta[name="description"]').getAttribute("content"),
    theme_color: "#103e43",
    start_url: "./",
    scope: "./",
    icons: [{ src: "./works/valve.svg" }],
  });
});
