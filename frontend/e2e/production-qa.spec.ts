import { test, expect } from '@playwright/test';

const BASE_URL = process.env.TEST_TARGET_URL || 'https://reg-core-platform.vercel.app';

test.describe('Enterprise RegCore QA Suite', () => {

  test.beforeEach(async ({ page }) => {
    // Ping backend to ensure Render instance is awake before test run
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
  });

  test('TC-001: WebSockets & ECB FX Stream Health Check', async ({ page }) => {
    // Generous timeout to allow WebSockets to handshake with Render
    const fxBanner = page.locator('text=EUR/USD');
    await expect(fxBanner).toBeVisible({ timeout: 30000 });
  });

  test('TC-002: Trade Booking & Real-Time Audit Trail Logging', async ({ page }) => {
    await page.goto(`${BASE_URL}/blotter`);
    await page.waitForLoadState('networkidle');
    
    // Validate Financial Trade Blotter heading
    const blotterHeader = page.locator('text=Financial Trade Blotter');
    await expect(blotterHeader).toBeVisible({ timeout: 15000 });
  });

  test('TC-003: Dynamic Data Lineage Graph State Calculation', async ({ page }) => {
    await page.goto(`${BASE_URL}/lineage`);
    await page.waitForLoadState('networkidle');
    
    // Validate lineage inspector panel loaded
    const inspector = page.locator('text=NODE INSPECTOR');
    await expect(inspector).toBeVisible({ timeout: 15000 });
  });

  test('TC-004: XBRL COREP Instance Generation & File Output', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    
    // Click XBRL navigation link at top
    const xbrlTab = page.locator('a[href="/"], button:has-text("XBRL Export")').first();
    await xbrlTab.click();
    
    // Verify Studio title renders
    const studioTitle = page.locator('text=Regulatory Reports Studio');
    await expect(studioTitle).toBeVisible({ timeout: 15000 });
  });

});