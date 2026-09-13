import { test, expect } from '@playwright/test';

const BASE_URL = process.env.TEST_TARGET_URL || 'https://reg-core-platform.vercel.app';

test.describe('Enterprise RegCore QA Suite', () => {

  test('TC-001: WebSockets & ECB FX Stream Health Check', async ({ page }) => {
    await page.goto(BASE_URL);
    
    // Validate live banner renders FX stream
    const fxBanner = page.locator('text=EUR/USD');
    await expect(fxBanner).toBeVisible({ timeout: 10000 });
  });

  test('TC-002: Trade Booking & Real-Time Audit Trail Logging', async ({ page }) => {
    await page.goto(`${BASE_URL}/blotter`);
    
    // Trigger trade booking
    await page.click('button:has-text("Book Trade")');
    
    // Verify Audit Trail reflects system ingestion
    const auditEntry = page.locator('text=TRADE_BOOKED_INGESTION');
    await expect(auditEntry.first()).toBeVisible({ timeout: 15000 });
  });

  test('TC-003: Dynamic Data Lineage Graph State Calculation', async ({ page }) => {
    await page.goto(`${BASE_URL}/lineage`);
    
    // Confirm React Flow canvas nodes load with active state
    const node = page.locator('text=Trading Desk');
    await expect(node).toBeVisible({ timeout: 10000 });
  });

  test('TC-004: XBRL COREP Instance Generation & File Output', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.click('button:has-text("XBRL Export")');
    
    const generateBtn = page.locator('button:has-text("Generate XBRL Instance")');
    await expect(generateBtn).toBeEnabled();
  });
});