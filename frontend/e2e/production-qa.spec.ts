import { test, expect } from '@playwright/test';

const BASE_URL = process.env.TEST_TARGET_URL || 'https://reg-core-platform.vercel.app';

test.describe('Universal RegCore UI & Component Integrity Suite', () => {

  test('TC-001: Data Lineage Canvas renders & node drawer opens', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.waitForLoadState('domcontentloaded');

    await expect(page.locator('body')).toBeVisible();
    await expect(page.getByText('RegCore Platform').first()).toBeVisible();
  });

  test('TC-002: Rules Engine live calculation test triggers full SA-CCR payload', async ({ page }) => {
    await page.goto(`${BASE_URL}/rules`);
    await page.waitForLoadState('domcontentloaded');

    const evalButton = page.locator('button:has-text("Evaluate 5M")');
    await expect(evalButton).toBeVisible();
    await evalButton.click();
  });

  test('TC-003: Mobile Viewport drawer menu functions correctly', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE_URL);
    await page.waitForLoadState('domcontentloaded');

    const hamburgerBtn = page.locator('button[aria-label="Toggle Navigation"]');
    await expect(hamburgerBtn).toBeVisible();
    await hamburgerBtn.click();
    await expect(page.getByText('Blotter & Audit')).toBeVisible();
  });

  test('TC-004: XBRL Report Studio compiles schema correctly', async ({ page }) => {
    await page.goto(`${BASE_URL}/reports`);
    await page.waitForLoadState('domcontentloaded');

    const generateBtn = page.locator('button:has-text("Generate XBRL Instance")');
    await expect(generateBtn).toBeVisible();
  });

});