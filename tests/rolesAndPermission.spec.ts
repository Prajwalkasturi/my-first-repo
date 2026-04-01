import { expect, test } from "@playwright/test";
import { faker } from "@faker-js/faker";

test.use({ storageState: "auth.json" });

test("Team Module → Roles and Permissions Operations", async ({ page }) => {
  const BASE_URL = "https://surya.leadrat.info";
  
  // ── Step 0: Generate Dynamic Data ─────────────────────────
  const roleName = `Role_${faker.string.alphanumeric(5)}`;
  
  // ── Step 1: Navigation ────────────────────────────────────
  await page.goto(BASE_URL);
  await page.waitForTimeout(2000); // Wait for page load
  
  await page.getByText('Team Manage Users Manage').click();
  await expect(page.getByRole('row', { name: 'Full Name Department' })).toBeVisible();

  await page.getByRole('link', { name: 'Roles and Permissions' }).click();
  await expect(page.getByRole('row', { name: 'Actions Role Name Description' })).toBeVisible();
  await page.waitForTimeout(1000); 

  // ── Step 2: Create New Role ────────────────────────────────
  await page.locator('div').filter({ hasText: 'Add New Role' }).nth(5).click();
  await expect(page.getByRole('heading', { name: 'Add New Role' })).toBeVisible();

  await page.getByRole('textbox', { name: 'ex. Manager' }).click();
  await page.getByRole('textbox', { name: 'ex. Manager' }).fill(roleName);
  await page.waitForTimeout(1000); // Wait after typing

  // Checkmarks logic
  await page.locator('.checkmark').first().click();
  await page.locator('div:nth-child(3) > div > .checkbox-container > .checkmark').first().click();
  await page.locator('div:nth-child(4) > div > .checkbox-container > .checkmark').first().click();
  await page.locator('div:nth-child(6) > div > .checkbox-container > .checkmark').first().click();
  await page.locator('div:nth-child(7) > div > .checkbox-container > .checkmark').first().click();
  await page.locator('div:nth-child(8) > div > .checkbox-container > .checkmark').first().click();
  
  await page.waitForTimeout(1000); // Pause to see selected permissions
  await page.getByText('Save').click();
  
  // Verify the role appeared
  await expect(page.getByRole('gridcell', { name: roleName })).toBeVisible();
  await page.waitForTimeout(2000); // Wait for grid to refresh

  // ── Step 3: Add Member ─────────────────────────────────────
  await page.locator('#clkAddMember').first().click();
  await expect(page.getByRole('heading', { name: 'Are you sure you want to' })).toBeVisible();
  await page.waitForTimeout(1000); 

  await page.getByRole('button', { name: 'Yes' }).click();
  await page.waitForTimeout(2000); // Wait for member assignment to process

  // ── Step 4: Pagination ──────────────────────────────────────
  await page.locator('.ng-arrow-wrapper').click();
  await page.waitForTimeout(500); // Wait for dropdown animation
  
  await page.getByRole('option', { name: '25' }).click();
  await page.waitForTimeout(2000); // Final pause to verify results
  
  console.log(`✅ Roles and Permissions test completed for: ${roleName}`);
});