import { test, expect } from "@playwright/test";
for (const [device, width, height] of [
  ["desktop", 1440, 900],
  ["tablet", 820, 1180],
  ["mobile", 390, 844],
] as const) {
  test(device + " showcase and checkout", async ({ page }, info) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await page.goto("/");
    await expect(page.locator(".loader")).toHaveCount(0);
    await expect(page.locator("h1")).toContainText("BEYOND");
    await page.screenshot({ path: info.outputPath("hero.png") });
    if (device === "mobile") {
      await page.getByRole("button", { name: "Open menu" }).click();
      await expect(page.locator("nav")).toBeVisible();
    }
    await page.getByRole("navigation").getByText("Engineering").click();
    await page.getByRole("button", { name: "Exploded view" }).click();
    await expect(
      page.getByRole("heading", { name: "Inside the sound." }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Materials", exact: true }).click();
    await expect(page.locator(".engineering h2")).toHaveText(
      "The finishing touch.",
    );
    await page.getByRole("button", { name: "Play audio" }).click();
    await expect(
      page.getByRole("button", { name: "Pause audio" }),
    ).toBeVisible();
    await page.getByRole("button", { name: /Noise cancellation/ }).click();
    await page.getByRole("button", { name: "Pause audio" }).click();
    await page
      .getByRole("button", { name: "Champagne Gold", exact: true })
      .click();
    await expect(page.locator(".shop .model-poster")).toHaveAttribute(
      "alt",
      /Champagne Gold/,
    );
    await page.getByText("Concept specifications", { exact: true }).click();
    await expect(page.getByText("USB-C")).toBeVisible();
    await page.getByRole("button", { name: "Add to bag" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Add one Champagne Gold" }).click();
    await expect(page.getByRole("dialog")).toContainText("$798");
    await page.keyboard.press("Escape");
    await page.reload();
    await page.getByRole("button", { name: "Open bag, 2 items" }).click();
    await page
      .getByRole("button", { name: "Remove one Champagne Gold" })
      .click();
    await page.getByRole("button", { name: "Complete demo order" }).click();
    await expect(page.getByRole("dialog")).toContainText("Demo order complete");
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(errors).toEqual([]);
  });
}
test("WebGL renders and can switch back to studio", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.getByRole("button", { name: "View in 3D" }).click();
  await expect(page.locator(".hero canvas")).toBeVisible();
  await expect
    .poll(() =>
      page
        .locator(".hero canvas")
        .evaluate((c) => (c as HTMLCanvasElement).width),
    )
    .toBeGreaterThan(100);
  await page.getByRole("button", { name: "Studio view" }).click();
  await expect(page.locator(".hero canvas")).toHaveCount(0);
  expect(errors).toEqual([]);
});
test("unavailable WebGL shows product poster", async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      type: string,
      ...rest: unknown[]
    ) {
      if (type.includes("webgl")) return null;
      return Reflect.apply(get, this, [type, ...rest]);
    } as typeof get;
  });
  await page.goto("/");
  await page.getByRole("button", { name: "View in 3D" }).click();
  await expect(page.locator(".hero .model-poster")).toBeVisible();
});
