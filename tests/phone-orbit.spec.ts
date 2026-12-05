import { test, expect } from "@playwright/test";

test.use({ hasTouch: true, isMobile: true });
for (const [width, height] of [
  [320, 568],
  [390, 844],
  [844, 390],
]) {
  test(`horizontal inspection and native vertical scroll at ${width}x${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const canvas = page.locator("#overview .phone-shot canvas");
    await expect(canvas).toBeVisible();
    await expect(canvas).toHaveAttribute("data-orbit-ready", "true");
    const box = (await canvas.boundingBox())!;
    const x = box.x + box.width * 0.45,
      y = Math.min(height - 12, box.y + box.height * 0.65);
    const cdp = await page.context().newCDPSession(page);
    const swipe = async (dx: number, dy: number) => {
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x, y }],
      });
      for (let i = 1; i <= 8; i++)
        await cdp.send("Input.dispatchTouchEvent", {
          type: "touchMove",
          touchPoints: [{ x: x + (dx * i) / 8, y: y + (dy * i) / 8 }],
        });
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
    };
    await swipe(85, 0);
    await expect(page.locator(".scene[data-explored]")).toBeVisible();
    expect(await page.evaluate(() => scrollY)).toBeLessThan(3);
    await swipe(0, -94);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(25);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const heroY = (await canvas.boundingBox())!.y;
    expect(heroY).toBeLessThan(box.y - 25);
    await expect(page.locator(".stage-track")).toHaveCount(0);
    for (const selector of [
      "#engineering-0",
      "#engineering-1",
      "#engineering-2",
      "#sound",
      ".energy",
      "#shop",
      "#engineering-1",
    ]) {
      const shot = page.locator(selector + " .phone-shot");
      await shot.evaluate((el) => el.scrollIntoView({ block: "center" }));
      await expect(shot.locator("canvas")).toBeInViewport();
      const yBefore = (await shot.boundingBox())!.y;
      await page.evaluate(() => scrollBy(0, 55));
      await expect
        .poll(async () => yBefore - (await shot.boundingBox())!.y)
        .toBeGreaterThan(45);
      expect(
        await page.locator(".phone-shot canvas").count(),
      ).toBeLessThanOrEqual(3);
    }
    await page.screenshot({
      path: test.info().outputPath("inline-engineering.png"),
    });
    await page.setViewportSize({ width: height, height: width });
    await expect(page.locator(".phone-shot canvas").first()).toBeVisible();
    await cdp.detach();
  });
}
