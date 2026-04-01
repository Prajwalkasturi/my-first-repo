import { Page, expect } from "@playwright/test";

export async function selectNgOption(
  page: Page,
  label: string,
  value: string
) {
  const field = page.getByText(label, { exact: true }).locator("xpath=..");

  const ngSelectContainer = field.locator("ng-select");
  await expect(ngSelectContainer).toBeVisible({ timeout: 10000 });

  await ngSelectContainer.click();

  const searchInput = ngSelectContainer.locator("input[type='text']");
  await expect(searchInput).toBeVisible({ timeout: 5000 });

  await searchInput.fill(value);

  const listbox = page.locator('[role="listbox"]').last();
  await expect(listbox).toBeVisible({ timeout: 10000 });

  const option = listbox
    .locator('[role="option"]')
    .filter({ hasText: value })
    .first();

  await expect(option).toBeVisible({ timeout: 5000 });
  await option.click();

  await expect(listbox).toBeHidden({ timeout: 5000 }).catch(() => {});
}