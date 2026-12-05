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
    if (device === "mobile") {
      await page
        .locator("#engineering-0")
        .getByRole("link", { name: "Exploded view" })
        .click();
      await expect(page.locator("#engineering-1 h2")).toBeInViewport();
      await page
        .locator("#engineering-1")
        .getByRole("link", { name: "Materials" })
        .click();
      await expect(page.locator("#engineering-2 h2")).toBeInViewport();
    } else {
      await page.getByRole("button", { name: "Exploded view" }).click();
      await expect(
        page.getByRole("heading", { name: "Inside the sound." }),
      ).toBeVisible();
      await page
        .getByRole("button", { name: "Materials", exact: true })
        .click();
      await expect(page.locator(".engineering h2")).toHaveText(
        "The finishing touch.",
      );
    }
    await page.getByRole("button", { name: "Play audio" }).click();
    await expect(
      page.getByRole("button", { name: "Pause audio" }),
    ).toBeVisible();
    await page.getByRole("button", { name: /Noise cancellation/ }).click();
    await page.getByRole("button", { name: "Pause audio" }).click();
    await page
      .getByRole("button", { name: "Champagne Gold", exact: true })
      .click();
    await expect(
      page.locator(
        device === "mobile"
          ? "#shop .model-poster"
          : ".product-stage .model-poster",
      ),
    ).toHaveAttribute("alt", /Champagne Gold/);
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
for (const [width, height] of [
  [1440, 900],
  [820, 1180],
  [844, 390],
]) {
  test(
    "continuous scroll story at " + width + "x" + height,
    async ({ page }, info) => {
      await page.setViewportSize({ width, height });
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto("/");
      const canvas = page.locator(".product-stage canvas");
      await expect(canvas).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Still view" }),
      ).toHaveCount(0);
      const original = await canvas.elementHandle();
      for (const id of [
        "#overview",
        "#engineering",
        "#sound",
        ".energy",
        ".life",
        "#shop",
      ]) {
        await page.locator(id).evaluate((el) => {
          const top = el.getBoundingClientRect().top + scrollY;
          const offset =
            el.id === "engineering"
              ? (el.clientHeight - innerHeight) * 0.46
              : 0;
          window.scrollTo(0, top + offset);
        });
        await expect
          .poll(() =>
            page.locator(id).evaluate((el) => {
              const r = el.getBoundingClientRect();
              return r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5;
            }),
          )
          .toBe(true);
        await expect
          .poll(() =>
            canvas.evaluate((c) => {
              const b = c.getBoundingClientRect();
              return b.bottom > 0 && b.top < innerHeight && b.width > 100;
            }),
          )
          .toBe(true);
        expect(await canvas.evaluate((c, first) => first === c, original)).toBe(
          true,
        );
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
        if (id === "#engineering")
          await expect(page.locator(".engineering h2")).toHaveText(
            "Inside the sound.",
          );
        if (width > 700 || width > height) {
          const right = ["#overview", "#sound", ".life"].includes(id);
          await expect
            .poll(() =>
              canvas.evaluate(
                (c) => c.getBoundingClientRect().left > innerWidth * 0.4,
              ),
            )
            .toBe(right);
          const copy = page.locator(id).locator("h1,h2").first();
          const bounds = await copy.boundingBox();
          expect(bounds).toBeTruthy();
          expect(
            right
              ? bounds!.x + bounds!.width <= width * 0.53
              : bounds!.x >= width * 0.47,
          ).toBe(true);
        } else if (id === ".life") {
          const image = page.locator(".life img");
          await image.evaluate((img) => (img as HTMLImageElement).decode());
          expect(
            await image.evaluate((el) => {
              const img = el as HTMLImageElement,
                r = img.getBoundingClientRect(),
                stage = document
                  .querySelector(".product-stage")!
                  .getBoundingClientRect();
              return (
                r.top >= stage.bottom - 1 &&
                r.left >= 0 &&
                r.right <= innerWidth &&
                Math.abs(
                  r.width / r.height - img.naturalWidth / img.naturalHeight,
                ) < 0.01
              );
            }),
          ).toBe(true);
        }
        await page.screenshot({ path: info.outputPath(id.slice(1) + ".png") });
      }
      const chargeCheckpoint = await page.evaluate(() => {
        const anchor = (selector: string) => {
          const section = document.querySelector(selector)!;
          return (
            section.getBoundingClientRect().top +
            scrollY +
            Math.max(0, (section.clientHeight - innerHeight) * 0.45)
          );
        };
        const sound = anchor("#sound"),
          battery = anchor(".energy");
        return Math.round(sound + (battery - sound) * 0.76);
      });
      await page.evaluate((y) => scrollTo(0, y), chargeCheckpoint);
      await expect(page.locator(".energy-meter strong")).toHaveText("30hr");
      await page.evaluate(() => scrollTo(0, 0));
      await expect(page.locator(".engineering h2")).toHaveText(
        "Form follows feeling.",
      );
      await page.evaluate((y) => scrollTo(0, y), chargeCheckpoint);
      await expect(page.locator(".energy-meter strong")).toHaveText("30hr");
      await page.evaluate(() =>
        scrollTo(0, document.documentElement.scrollHeight),
      );
      await expect
        .poll(() =>
          page.evaluate(
            () =>
              document.querySelector(".product-stage")!.getBoundingClientRect()
                .bottom <=
              document.querySelector("footer")!.getBoundingClientRect().top + 1,
          ),
        )
        .toBe(true);
      await page.screenshot({ path: info.outputPath("footer.png") });
      await page.getByRole("button", { name: "Champagne Gold" }).click();
      await expect(page.locator(".product-stage .scene")).toHaveAttribute(
        "aria-label",
        /gold/,
      );
      await page.getByRole("button", { name: "Add to bag" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      expect(errors).toEqual([]);
    },
  );
}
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

  await expect(page.locator(".product-stage .model-poster")).toBeVisible();
});
