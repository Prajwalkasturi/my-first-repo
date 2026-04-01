import { test, expect } from "@playwright/test";
import { faker } from "@faker-js/faker";

test.use({ storageState: "auth.json" });

/**
 * Opens an ng-select by its visible field label, then searches and picks an option.
 */
async function selectNgOption(
  page: import("@playwright/test").Page,
  label: string,
  value: string
) {
  const dialog = page.getByRole("dialog");
  const field = dialog.getByText(label, { exact: true }).locator("xpath=..");
  const ngSelect = field.locator("ng-select").first();

  await expect(ngSelect).toBeVisible();
  await ngSelect.click();

  const searchInput = ngSelect.locator("input[type='text']");
  await expect(searchInput).toBeVisible();
  await searchInput.fill(value);

  const listbox = page.locator('[role="listbox"]').last();
  await expect(listbox).toBeVisible();

  const option = listbox
    .locator('[role="option"]')
    .filter({ hasText: value })
    .first();

  await expect(option).toBeVisible();
  await option.click();

  await expect(ngSelect).toContainText(value);
}

const teamVariants = [
  { leader: "lala M", member: "admin surya" },
  { leader: "Akash Biswas", member: "Abhi J"  },
  { leader: "Amit Pandey", member: "Abid Ansari" },
];

test("Manage Teams → Create Team, Export Members, then Delete Team", async ({ page }) => {
  const variant = teamVariants[Math.floor(Math.random() * teamVariants.length)];
  const teamName = faker.company.name();
  const BASE_URL = "https://surya.leadrat.info";

  // ── Navigate ───────────────────────────────────────────────────────────────
  await page.goto(BASE_URL);
  await page.waitForLoadState("networkidle");
//   console.log(`🌐 Navigated to ${BASE_URL}`);

  // ── Sidebar: Team → Manage Teams ──────────────────────────────────────────
  await page.getByText("Team", { exact: true }).click();
  await expect(page.getByText("Manage Teams")).toBeVisible();
  await page.getByText("Manage Teams").click();
  await expect(
    page.getByRole("heading", { name: "Teams", exact: true })
  ).toBeVisible();
//   console.log("📂 Navigated to: Manage Teams page");

  // ── Create Team ────────────────────────────────────────────────────────────
  await page.getByText("Add Team").click();
  await expect(page.getByRole("heading", { name: "Add Team" })).toBeVisible();
//   console.log("➕ Opened 'Add Team' dialog");

  await page.getByRole("textbox", { name: /Leads Recovery Team/i }).fill(teamName);
//   console.log(`✏️  Created team name: "${teamName}"`);

  await selectNgOption(page, "Team Leader", variant.leader);
//   console.log(`✅ Selected Team Leader: "${variant.leader}"`);

  await selectNgOption(page, "Select Member(s)", variant.member);
//   console.log(`✅ Selected Member: "${variant.member}"`);

  await page.getByRole("button", { name: "Save Team" }).click();

  // Confirm modal closed and we are back on Teams list
  await expect(page.getByRole("heading", { name: "Add Team" })).toBeHidden();
  await expect(
    page.getByRole("heading", { name: "Teams", exact: true })
  ).toBeVisible();

  console.log("🎉 TEAM CREATED SUCCESSFULLY!");
  console.log(`   ├─ Team Name   : ${teamName}`);
  console.log(`   ├─ Team Leader : ${variant.leader}`);
  console.log(`   └─ Member      : ${variant.member}`);

  // ── Find newly created team card ───────────────────────────────────────────
  const searchTeam = page.getByRole("textbox", { name: /Search team/i });
  await searchTeam.fill(teamName);
  await searchTeam.press("Enter");

  await expect
    .poll(
      async () =>
        await page
          .locator('[class*="bg-white"]')
          .filter({ has: page.getByRole("heading", { name: teamName }) })
          .count(),
      { timeout: 20000, message: `Team card not found for ${teamName}` }
    )
    .toBeGreaterThan(0);

  const teamCard = page
    .locator('[class*="bg-white"]')
    .filter({ has: page.getByRole("heading", { name: teamName }) })
    .first();

  await expect(teamCard).toBeVisible();
  await teamCard.scrollIntoViewIfNeeded();
  await teamCard.hover();

  const viewMembers = teamCard.getByText(/^\s*View Members\s*$/);
  await expect(viewMembers).toBeVisible({ timeout: 5000 });
  await viewMembers.click();
  console.log("👁️  Clicked 'View Members' — navigating to Members view");

  // ── Export Members ─────────────────────────────────────────────────────────
  await expect(page.getByText(/Manage Members/i)).toBeVisible({ timeout: 15000 });

  const exportButton = page
    .locator("div.bg-accent-green")
    .filter({ hasText: /^\s*Export\s*$/ })
    .first()
    .or(page.getByRole("button", { name: /^Export$/ }))
    .or(page.locator("text=Export").first());

  await expect(exportButton).toBeVisible({ timeout: 15000 });

  const confirmExportButton = page.getByRole("button", { name: /Confirm Export/i });
  const exportTrackerHeading = page.getByRole("heading", { name: /Export Tracker/i });

//   console.log("📤 Initiating export...");
  await exportButton.click();
  await Promise.race([
    confirmExportButton.waitFor({ state: "visible", timeout: 5000 }),
    exportTrackerHeading.waitFor({ state: "visible", timeout: 5000 }),
  ]).catch(async () => {
    await exportButton.click({ force: true });
  });

  await Promise.race([
    confirmExportButton.waitFor({ state: "visible", timeout: 10000 }),
    exportTrackerHeading.waitFor({ state: "visible", timeout: 10000 }),
  ]).catch(() => {});

  if (await confirmExportButton.isVisible().catch(() => false)) {
    const exportDialog = page.getByRole("dialog");
    await expect(exportDialog).toBeVisible();

    const columnSelect = exportDialog.locator("ng-select").first();
    await columnSelect.click();

    const listbox = page.getByRole("listbox");
    await expect(listbox).toBeVisible();
    await listbox.getByRole("option", { name: /All Columns/i }).click();


    await confirmExportButton.click();
    await expect(exportDialog).toBeHidden();
    console.log("✅ EXPORT CONFIRMED SUCCESSFULLY");
  }

  // ── Navigate back to Teams page ────────────────────────────────────────────
  const backToTeams = page.locator(".icon.ic-triangle-up");
  if (await backToTeams.first().isVisible().catch(() => false)) {
    await backToTeams.click();
    await expect(
      page.getByRole("heading", { name: "Teams", exact: true })
    ).toBeVisible();

  }

  // ── Open Export Tracker ────────────────────────────────────────────────────
  const trackerDialog = page.getByRole("dialog").filter({
    has: page.getByRole("heading", { name: /Export Tracker/i }),
  });

  if (
    !(await exportTrackerHeading.isVisible().catch(() => false)) &&
    !(await trackerDialog
      .getByRole("heading", { name: /Export Tracker/i })
      .isVisible()
      .catch(() => false))
  ) {
    await page.getByRole("button", { name: /Export Tracker/i }).click();

  }

  await expect(trackerDialog).toBeVisible();

  await page.getByRole("button", { name: /Click to Refresh Data/i }).click();
  console.log("✅ EXPORT TRACKER: Data refreshed");

  await expect(
    trackerDialog.getByRole("link", { name: /Ready to Download/i }).first()
  ).toBeVisible({ timeout: 15000 });

  console.log("🎉 EXPORT TRACKER: File is 'Ready to Download'!");
  console.log(`   ├─ Team        : ${teamName}`);
  console.log(`   └─ Status      : Ready to Download ✅`);

  // ── Close Export Tracker ───────────────────────────────────────────────────
  await page.locator(".ic-close-secondary").click();
  await expect(trackerDialog).toBeHidden();


  // ── Confirm we are back on Teams page ─────────────────────────────────────
  await expect(
    page.getByRole("heading", { name: "Teams", exact: true })
  ).toBeVisible();


  // ══════════════════════════════════════════════════════════════════════════
  // ── DELETE the newly created team ─────────────────────────────────────────
  // ══════════════════════════════════════════════════════════════════════════

  // Search again to bring the team back into view
  const searchTeamForDelete = page.getByRole("textbox", { name: /Search team/i });
  await searchTeamForDelete.fill(teamName);
  await searchTeamForDelete.press("Enter");

  await expect
    .poll(
      async () =>
        await page
          .locator('[class*="bg-white"]')
          .filter({ has: page.getByRole("heading", { name: teamName }) })
          .count(),
      { timeout: 20000, message: `Team card not found for deletion: ${teamName}` }
    )
    .toBeGreaterThan(0);

  const teamCardForDelete = page
    .locator('[class*="bg-white"]')
    .filter({ has: page.getByRole("heading", { name: teamName }) })
    .first();

  await expect(teamCardForDelete).toBeVisible();

  await teamCardForDelete.scrollIntoViewIfNeeded();
  await teamCardForDelete.hover();

  const deleteIcon = teamCardForDelete.locator(".icon.ic-red-120");
  await expect(deleteIcon).toBeVisible({ timeout: 5000 });
  await deleteIcon.click();


  // ── Confirm deletion dialog ────────────────────────────────────────────────
  await expect(
    page.getByRole("heading", { name: "Delete team permanently?" })
  ).toBeVisible();


  await page
  .getByRole("heading", { name: "Delete", exact: true })
  .click();


  // ── Verify team is gone ────────────────────────────────────────────────────
  await expect(
    page.getByRole("heading", { name: "Teams", exact: true })
  ).toBeVisible();

  await expect(
    page
      .locator('[class*="bg-white"]')
      .filter({ has: page.getByRole("heading", { name: teamName }) })
  ).toHaveCount(0, { timeout: 10000 });

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("✅ TEAM DELETED SUCCESSFULLY!");
  console.log(`   ├─ Team Name   : ${teamName}`);
  console.log(`   ├─ Team Leader : ${variant.leader}`);
  console.log(`   └─ Member      : ${variant.member}`);
  console.log("🏁 TEST COMPLETED SUCCESSFULLY");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
});