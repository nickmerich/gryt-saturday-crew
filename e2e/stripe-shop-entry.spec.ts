import { test, expect } from "@playwright/test";

// The shop is Stripe-only. The Shopify storefront integration was removed, and
// the page must keep working even if something still tried to reach it.
// These checks create no orders, customer records or payments.
for (const width of [1280, 375]) {
  test(`Pittsburgh-only shop survives Shopify failure at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1800 });
    await page.route("**/api/*/graphql.json", (route) =>
      route.fulfill({ status: 503, body: "Store unavailable" }),
    );
    await page.goto("/shop");
    const cap = page.getByRole("link", { name: "See the cap", exact: true });
    await expect(cap).toBeVisible();
    await expect(cap).toHaveAttribute("href", "/shop/pittsburgh-cap");
    await expect(page.getByText("The Founding Member Cap", { exact: true })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Cart, 0 items/ })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await cap.click();
    await expect(page).toHaveURL(/\/shop\/pittsburgh-cap$/);
    await expect(
      page.getByRole("heading", { name: "The Pittsburgh Cap", exact: true }),
    ).toBeVisible();
  });
}
