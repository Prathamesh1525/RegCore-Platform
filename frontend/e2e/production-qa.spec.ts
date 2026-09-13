import { test, expect } from '@playwright/test';

const BASE_URL = process.env.TEST_TARGET_URL || 'https://reg-core-platform.vercel.app';

test.describe('Enterprise RegCore QA Suite', () => {

  test('TC-001: Data Lineage Graph Canvas & API Connection Status', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');

    // Validate main heading and Node Inspector drawer
    const header = page.locator('h1', { hasText: 'RegCore Platform' });
    await expect(header).toBeVisible({ timeout: 15000 });

    const inspector = page.locator('text=NODE INSPECTOR');
    await expect(inspector).toBeVisible({ timeout: 15000 });
  });

  test('TC-002: Financial Trade Blotter & Real-Time Audit Trail', async ({ page }) => {
    await page.goto(`${BASE_URL}/blotter`);
    await page.waitForLoadState('networkidle');

    // Confirm Financial Trade Blotter header loads
    const blotterHeader = page.locator('text=Financial Trade Blotter');
    await expect(blotterHeader).toBeVisible({ timeout: 15000 });

    // Confirm System Audit Trail Log table renders
    const auditLogHeader = page.locator('text=Compliance Audit Trail');
    await expect(auditLogHeader).toBeVisible({ timeout: 15000 });
  });

  test('TC-003: Basel III Rules Engine & Live Exposure Test', async ({ page }) => {
    await page.goto(`${BASE_URL}/rules`);
    await page.waitForLoadState('networkidle');

    // Validate Rules Engine layout
    const rulesTitle = page.locator('text=Configured Rules');
    await expect(rulesTitle).toBeVisible({ timeout: 15000 });

    const calcButton = page.locator('button:has-text("Evaluate 5M EUR Exposure")');
    await expect(calcButton).toBeVisible({ timeout: 15000 });
  });

  test('TC-004: Regulatory Reports Studio & XBRL Exporter', async ({ page }) => {
    await page.goto(`${BASE_URL}/reports`);
    await page.waitForLoadState('networkidle');

    // Verify XBRL Exporter page renders
    const studioTitle = page.locator('text=Regulatory Reports Studio');
    await expect(studioTitle).toBeVisible({ timeout: 15000 });

    const generateBtn = page.locator('button:has-text("Generate XBRL Instance")');
    await expect(generateBtn).toBeVisible({ timeout: 15000 });
  });

});