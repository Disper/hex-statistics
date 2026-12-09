import { expect, test } from "@playwright/test";

const SHOTS = "test-results/screenshots";

test("close matches tab", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("./");

  const tab = page.getByRole("tab", { name: "Close matches" });
  await tab.click();
  await expect(tab).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("header")).toContainText("Close matches");

  const rows = page.getByTestId("close-match-row");
  await expect(rows).toHaveCount(100);
  const devs = (await rows.locator("td:nth-child(4)").allTextContents()).map((t) =>
    Number(t.replace("±", "")),
  );
  for (let i = 1; i < devs.length; i++) expect(devs[i]).toBeGreaterThanOrEqual(devs[i - 1]);

  await page.screenshot({ path: `${SHOTS}/close-matches-desktop.png`, fullPage: true });
  await page.setViewportSize({ width: 390, height: 800 });
  await page.screenshot({ path: `${SHOTS}/close-matches-mobile.png`, fullPage: true });
  await page.setViewportSize({ width: 1280, height: 900 });

  await page.getByLabel("Minimum games").selectOption({ label: "Any" });
  const first = (await rows.locator("td:nth-child(2)").allTextContents()).join("\n");
  expect(first).toContain("Beasts");
  expect(first).toContain("Purifiers");

  await rows.first().locator("button").first().click();
  await expect(page.getByRole("heading", { level: 1 })).not.toHaveText("Army statistics");

  await page.getByRole("button", { name: "Hex statistics" }).click();
  await page.getByRole("tab", { name: "Browse matrix" }).click();
  await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
  await page.getByRole("tab", { name: "Pool calculator" }).click();
  await expect(page.getByRole("heading", { name: "Your armies" })).toBeVisible();
});
