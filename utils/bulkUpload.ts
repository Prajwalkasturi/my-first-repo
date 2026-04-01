import { Page, expect } from "@playwright/test";
import { generateBulkUserExcel } from "./excelUserGenerator";
import path from "path";

export async function performBulkUpload(page: Page) {
  console.log("🚀 Starting Bulk Upload...");

  await generateBulkUserExcel();
  const filePath = "tests/UserTemplatedata.xlsx";

  console.log("✅ Excel generated");

  // Open dropdown
  await page.locator(".btn-right-dropdown .ng-arrow-wrapper").click();
  await expect(page.getByRole("listbox")).toBeVisible();

  // Bulk Upload
  await page.getByText("Bulk Upload").click();
  await expect(page.getByRole("heading", { name: "Import Users" })).toBeVisible();

  // Download template
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: /Download template/i }).click();
  await downloadPromise;

  console.log("✅ Template downloaded");

  // Upload Excel
  await page.setInputFiles("input[type='file']", filePath);

  await page.getByText("Proceed").click();
  await page.getByText("Finish Importing").click();

  // Confirmation
  await expect(
    page.getByRole("heading", { name: "User(s) Upload Scheduled" })
  ).toBeVisible();

  await page.getByRole("button", { name: "Ok got it" }).click();

//   console.log("✅ Bulk upload scheduled");

  // Tracker
  await page.locator(".ng-arrow-wrapper").first().click();
  await page.getByRole("option", { name: /Bulk upload Tracker/i }).click();

    const trackerDialog = page.getByRole("dialog");

   await expect(
  trackerDialog.getByRole("columnheader", { name: "Status" })
  ).toBeVisible();

  await page.getByRole("button", { name: /Click to Refresh Data/i }).click();

  await page.locator(".ic-close-secondary").click();

//   console.log("✅ Bulk Upload Tracker verified");
}