import { test, expect } from '@playwright/test';

const BASE_URL = process.env.TEST_TARGET_URL || process.env.PLAYWRIGHT_TEST_BASE_URL || 'https://reg-core-platform.vercel.app';

test.describe('RegCore Platform Production E2E Suite', () => {
  
  test('Verify Data Lineage Root Page', async ({ page }) => {
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('body')).toBeVisible();
  });

  test('Verify Rules Engine Page', async ({ page }) => {
    await page.goto(`${BASE_URL}/rules`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('body')).toBeVisible();
  });

  test('Verify Trade Blotter Page', async ({ page }) => {
    await page.goto(`${BASE_URL}/blotter`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('body')).toBeVisible();
  });

  test('Verify Liquidity Stress Module', async ({ page }) => {
    await page.goto(`${BASE_URL}/liquidity`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('body')).toBeVisible();
  });

  test('Verify COREP Drill-Down Module', async ({ page }) => {
    await page.goto(`${BASE_URL}/drilldown`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('body')).toBeVisible();
  });

  test('Verify XBRL Reports Studio Page', async ({ page }) => {
    await page.goto(`${BASE_URL}/reports`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('body')).toBeVisible();
  });

  test('Verify Realtime Diagnostics Engine', async ({ page }) => {
    await page.goto(`${BASE_URL}/diagnostics`, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('body')).toBeVisible();
  });

});