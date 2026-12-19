import { test, expect } from '@playwright/test';

// BROKEN TEST 1
// It fails in Chromium and Firefox. Find the root cause, fix it properly and explain it in FIXES.md.
// "Properly" means: no retries, no longer timeouts, no sleeps.

test('citizen sees the app header after logging in', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(process.env.CITIZEN_EMAIL!);
  await page.getByLabel('Password').fill(process.env.DEMO_PASSWORD!);
  // exact: the 5 demo-account buttons are named "Prefill login form with ...",
  // so a plain name: 'Login' matched 6 buttons (strict mode violation)
  await page.getByRole('button', { name: 'Login', exact: true }).click();

  // Web-first assertion: it retries until the header is visible (up to the expect timeout),
  // instead of a fixed 500 ms sleep and a one-time isVisible() check
  await expect(page.getByRole('banner')).toBeVisible();
});
