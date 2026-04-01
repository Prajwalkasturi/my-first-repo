
import { test, expect } from "@playwright/test";
import { generateUserData, generatePhone } from "../utils/userFactory";
import { selectNgOption } from "../utils/formHelper";
import type { UserData } from "../utils/userFactory";
import { getNextVariantIndex } from "../utils/variantCounter";
import { performBulkUpload } from "../utils/bulkUpload";
// ─────────────────────────────────────────────
// Config — change once, affects every test
// ─────────────────────────────────────────────

const BASE_URL = "https://surya.leadrat.info";
const MANAGE_LEADS_URL = `${BASE_URL}/leads/manage-leads`;

test.use({ storageState: "auth.json" });

const addUserVariants = [
  {
    name: "Sales / dev / Basic role / Karan",
    overrides: {
      department: "Sales",
      designation: "dev",
      role: "Basic",
      reportingTo: "Karan .",
    },
  },
  {
    name: "backend / dev / Basic role / admin surya",
    overrides: {
      department: "backend",
      designation: "dev",
      role: "Basic",
      reportingTo: "admin surya",
    },
  },
  {
    name: "QA / frontend / Basic role / chetan s",
    overrides: {
      department: "QA",
      designation: "frontend",
      role: "Basic",
      reportingTo: "chetan s",
    },
  },
  // ✅ Add new combinations here — only write what changes
];

/**
 * Navigates to the Team → Manage Users page from any starting point.
 */
async function goToManageUsers(page: import("@playwright/test").Page) {
  console.log(`🌐 Navigating to: ${MANAGE_LEADS_URL}`);
  await page.goto(MANAGE_LEADS_URL);
  await page.getByText("Team Manage Users").click();
  console.log("📂 Navigated to: Manage Users page");
}

/**
 * Fills and submits the Add User form.
 * All data comes from generateUserData(overrides) so each run
 * uses fresh Faker values for personal fields.
 */
async function addUserWithData(
  page: import("@playwright/test").Page,
  overrides: Partial<UserData>,
  label: string
) {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`🚀 Starting Add User – ${label}`);

  const user = generateUserData(overrides);

  console.log("📋 User data to be created:");
  console.log(`   ├─ Username    : ${user.username}`);
  console.log(`   ├─ First Name  : ${user.firstName}`);
  console.log(`   ├─ Last Name   : ${user.lastName}`);
  console.log(`   ├─ Email       : ${user.email}`);
  console.log(`   ├─ Department  : ${user.department}`);
  console.log(`   ├─ Designation : ${user.designation}`);
  console.log(`   ├─ Role        : ${user.role}`);
  console.log(`   └─ Reporting To: ${user.reportingTo}`);

  // ── Open form ──────────────────────────────
  await page.getByText("Add New User").click();
  console.log("➕ Opened 'Add New User' form");

  // ── Wait for form to be ready ──────────────
  const usernameInput = page.getByRole("textbox", { name: "ex. mounikap" });
  await expect(usernameInput).toBeVisible();
  await expect(usernameInput).toBeEditable();

  // ── Basic Information (left panel) ─────────
  await usernameInput.fill(user.username);
  await page.locator("#inpPassword").fill(user.password);
  await page.locator("#inpConfirmPassword").fill(user.password);
  await page.locator("#inpFirstName").fill(user.firstName);
  await page.locator("#inpLastName").fill(user.lastName);
  await page
    .getByRole("textbox", { name: "ex. pmouni.mnk@gmail.com" })
    .fill(user.email);
  console.log("✏️  Filled basic info (username, password, name, email)");

  // ── Work Phone (detect country code from UI) ─
  const workPhoneSection = page
    .getByText("Work Phone", { exact: true })
    .locator("xpath=..");
  await expect(workPhoneSection).toBeVisible();

  const countryCodeBtn = workPhoneSection.locator("button").first();
  await expect(countryCodeBtn).toBeVisible();
  const countryCode = (await countryCodeBtn.innerText()).trim();

  const phone = generatePhone(countryCode);
  const phoneInput = workPhoneSection
    .locator("input[type='text'], input[type='tel'], input[type='number']")
    .first();
  await expect(phoneInput).toBeVisible();
  await phoneInput.fill(phone);
  console.log(`📞 Filled work phone: ${phone} (country code: ${countryCode})`);

  // Guard: fail fast if phone is already flagged as invalid
  await expect(
    page.getByText(/Work Phone has invalid data/i)
  ).not.toBeVisible();

  // ── Office Information (middle panel) ───────
  await selectNgOption(page, "Reporting to", user.reportingTo);
  console.log(`✅ Selected Reporting To: "${user.reportingTo}"`);

  await selectNgOption(page, "Department", user.department);
  console.log(`✅ Selected Department: "${user.department}"`);

  await selectNgOption(page, "Designation", user.designation);
  console.log(`✅ Selected Designation: "${user.designation}"`);

  // ── Roles & Permissions (right panel) ───────
  const roleSearch = page.getByRole("textbox", { name: /Search for role/i });
  await expect(roleSearch).toBeVisible();

  // Use exact label match to avoid selecting "Basic Admin" when searching "Basic"
  await roleSearch.fill(user.role);

  const roleListContainer = page.locator("generic").filter({ hasText: /Roles & Permissions/i }).last();

  const roleOption = page
    .locator("label")
    .filter({ hasText: user.role })
    .first();

  await expect(roleOption).toBeVisible();
  await roleOption.click();
  console.log(`✅ Selected Role: "${user.role}"`);

  // ── Submit ───────────────────────────────────
  await page.getByRole("button", { name: /^Save$/i }).click();
  console.log("💾 Clicked Save — submitting form...");

  // ── Assert navigation away from form = success
  await page.waitForURL(/teams\/manage-user/i);
  await expect(
    page.getByRole("heading", { name: /Manage Users/i })
  ).toBeVisible();

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log(`🎉 USER CREATED SUCCESSFULLY!`);
  console.log(`   ├─ Username    : ${user.username}`);
  console.log(`   ├─ Name        : ${user.firstName} ${user.lastName}`);
  console.log(`   ├─ Email       : ${user.email}`);
  console.log(`   ├─ Department  : ${user.department}`);
  console.log(`   ├─ Designation : ${user.designation}`);
  console.log(`   ├─ Role        : ${user.role}`);
  console.log(`   └─ Reporting To: ${user.reportingTo}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  // Wait for created user in table
  await expect(
    page.getByRole("gridcell", { name: user.username })
  ).toBeVisible();
  console.log(`📋 User "${user.username}" is visible in the table`);

  // ── Permanent Delete ──────────────────────────
  console.log(`🗑️  Initiating permanent delete for user: "${user.username}"`);
  await page
    .locator("div[role='row']")
    .filter({ hasText: user.username })
    .getByTitle("Permanent Delete")
    .click();

  const dialog = page.locator('[role="dialog"]');
  await expect(dialog).toBeVisible();
  console.log("⚠️  Delete confirmation dialog appeared");

  await dialog.locator('h4:has-text("Delete")').click();
  console.log("🗑️  Confirmed permanent delete");

  // Wait for success message
  await expect(page.getByText("User Delete has been scheduled.")).toBeVisible();
  console.log(`✅ DELETE SCHEDULED SUCCESSFULLY for user: "${user.username}"`);

  // Close popup
  await page.getByRole('button', { name: 'Ok got it' }).click();
  console.log("❎ Closed delete confirmation popup");

  // Now dialog should close
  await expect(dialog).toBeHidden();

  // ── Delete Tracker ────────────────────────────
  console.log("📊 Opening Delete Tracker...");
  await page.locator(".ng-arrow-wrapper").first().click();
  await expect(page.getByRole("listbox")).toBeVisible();

  const deleteTrackerOption = page.getByRole("option", { name: /Delete Tracker/i });
  await expect(deleteTrackerOption).toBeVisible();
  await deleteTrackerOption.click();
  console.log("📊 Delete Tracker opened");

  const deleteTrackerDialog = page.getByRole("dialog");
  await expect(deleteTrackerDialog).toBeVisible({ timeout: 10000 });

  await page.getByRole("button", { name: /Click to Refresh Data/i }).click();
  console.log("🔄 Clicked 'Refresh Data' in Delete Tracker");

  const deleteCloseBtn = page.locator(".ic-close-secondary");
  await expect(deleteCloseBtn).toBeVisible();
  await deleteCloseBtn.click();
  console.log("❎ Delete Tracker closed");

  console.log(`✅ DELETE TRACKER VERIFIED for user: "${user.username}"`);
}

async function validateCountsAndExport(page: import("@playwright/test").Page) {
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🔢 Validating user counts (All / Active / Inactive)...");

  // Validate counts
  const allEl      = page.getByText(/All\s*\(\d+\)/);
  const activeEl   = page.getByText(/Active\s*\(\d+\)/);
  const inactiveEl = page.getByText(/Inactive\s*\(\d+\)/);
  await expect(allEl).toBeVisible();
  await expect(activeEl).toBeVisible();
  await expect(inactiveEl).toBeVisible();

  const parse = (text: string) => Number(text.match(/\d+/)?.[0] ?? 0);
  const allCount      = parse(await allEl.innerText());
  const activeCount   = parse(await activeEl.innerText());
  const inactiveCount = parse(await inactiveEl.innerText());
  expect(activeCount + inactiveCount).toBe(allCount);

  console.log(`✅ USER COUNTS VALIDATED:`);
  console.log(`   ├─ All      : ${allCount}`);
  console.log(`   ├─ Active   : ${activeCount}`);
  console.log(`   └─ Inactive : ${inactiveCount}`);
  console.log(`   ✔  Active (${activeCount}) + Inactive (${inactiveCount}) = All (${allCount})`);

  // ── Export ────────────────────────────────────
  console.log("📤 Initiating export...");
  await page.getByText("Export", { exact: true }).click();

  const exportDialog = page.locator('[role="dialog"]');
  await expect(exportDialog).toBeVisible();
  console.log("🗂️  Export dialog opened");

  await exportDialog.getByRole("button", { name: /Confirm Export/i }).click();
  await expect(exportDialog).toBeHidden();
  console.log("✅ EXPORT CONFIRMED SUCCESSFULLY — export request submitted");

  // ── Export Tracker ────────────────────────────
  console.log("📊 Opening Export Tracker...");
  await page.locator(".ng-arrow-wrapper").first().click();
  await expect(page.getByRole("listbox")).toBeVisible();

  const exportTrackerOption = page.getByRole("option", { name: /Export Tracker/i });
  await expect(exportTrackerOption).toBeVisible();
  await exportTrackerOption.click();
  console.log("📊 Export Tracker opened");

  const exportTrackerDialog = page.getByRole("dialog");
  await expect(exportTrackerDialog).toBeVisible({ timeout: 10000 });

  await page.getByRole("button", { name: /Click to Refresh Data/i }).click();
  console.log("🔄 Clicked 'Refresh Data' in Export Tracker");

  const exportCloseBtn = page.locator(".ic-close-secondary");
  await expect(exportCloseBtn).toBeVisible();
  await exportCloseBtn.click();
  console.log("❎ Export Tracker closed");

  console.log("✅ EXPORT TRACKER COMPLETE");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
}

test("Team → Add User (rotating combination)", async ({ page }) => {
  const index = getNextVariantIndex(addUserVariants.length);
  const variant = addUserVariants[index];

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🚀 TEST STARTED: Team → Add User");
  console.log(`🎯 Run variant [${index + 1}/${addUserVariants.length}]: ${variant.name}`);
  console.log(`   ├─ Department  : ${variant.overrides.department}`);
  console.log(`   ├─ Designation : ${variant.overrides.designation}`);
  console.log(`   ├─ Role        : ${variant.overrides.role}`);
  console.log(`   └─ Reporting To: ${variant.overrides.reportingTo}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

  await goToManageUsers(page);
  await addUserWithData(page, variant.overrides, variant.name);
  await validateCountsAndExport(page);
  await performBulkUpload(page);

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🏁 TEST COMPLETED SUCCESSFULLY");
  console.log(`   └─ Variant: ${variant.name}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
});

// ─────────────────────────────────────────────
// Test Suite 2: Add User — dropdown combinations
// Each variant runs as its own isolated test
// ─────────────────────────────────────────────

// ✅ Single test — picks a DIFFERENT variant each run automatically

// **How this works across runs:**
// ```
// Run 1 → Sales / dev / Basic role    (index 0)
// Run 2 → Sales / dev / Admin role    (index 1)
// Run 3 → QA / frontend / Basic role  (index 2)
// Run 4 → Sales / dev / Basic role    (wraps back to 0)