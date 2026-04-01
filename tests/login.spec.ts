import { test, expect } from "@playwright/test";

test("Authenticate and save session", async ({ page }) => {

  console.log("Starting authentication flow...");


  await page.goto("https://surya.leadrat.info/login", {
    // waitUntil: "domcontentloaded",
  });


await page.getByTestId('inpLoginName').fill('pksuryaadmin');
await page.getByTestId('inpLoginPassword').fill('Magan458');
  
  await Promise.all([
    page.waitForURL(/manage-leads/i, { timeout: 90000 }),
    page.locator("h4.btn-accent-green-xl").click(),
  ]);

  // Ensure dashboard loaded completely
  await page.waitForLoadState("networkidle");

  // Optional verification (QA-level validation)
  await expect(page).toHaveURL(/manage-leads/i);

  console.log("✅ Login successful. Saving session...");

  // Save authenticated session
  await page.context().storageState({ path: "auth.json" });

  console.log("✅ auth.json created successfully");
});


