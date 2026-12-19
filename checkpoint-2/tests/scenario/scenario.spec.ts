import { test, expect, type Page } from '@playwright/test';
import { loginAs, credentialsOf } from '../helpers/auth';
import { submitRequest, uniqueTitle } from '../helpers/requests';

// Data rows of the My Requests grid. Only data rows have a "View Details" button,
// so the header row is never counted.
function requestRows(page: Page) {
  return page.getByRole('row').filter({ has: page.getByRole('button', { name: 'View Details' }) });
}

// Search in the "Filter Requests" panel (not the grid toolbar's quick filter, which has no such placeholder)
async function searchMyRequests(page: Page, text: string) {
  await page.getByPlaceholder('Search requests').fill(text);
}

test.describe('Login', () => {
  test('shows an error for a wrong password and stays on the login page', async ({ page }) => {
    const { email } = credentialsOf('Citizen');
    const wrongPassword = 'wrong-password';

    await page.goto('/login');
    await page.getByLabel('Email').fill(email);
    await page.getByLabel('Password').fill(wrongPassword);
    // exact: the demo-account buttons are named "Prefill login form with ..."
    await page.getByRole('button', { name: 'Login', exact: true }).click();

    await expect(page.getByText('Invalid email or password')).toBeVisible();
    await expect(page).toHaveURL('/login');
  });
});

test.describe('New request wizard', () => {
  test('keeps the citizen on step 1 when the title is too short', async ({ page }) => {
    const shortTitle = 'Lamp'; // 4 characters, at least 5 are needed

    await loginAs(page, 'Citizen');
    await page.getByRole('banner').getByRole('link', { name: 'New Request' }).click();
    await expect(page.getByRole('heading', { name: 'Basic Information', exact: true })).toBeVisible();

    await page.getByRole('textbox', { name: 'Request Title' }).fill(shortTitle);
    await page.getByRole('button', { name: 'Next' }).click();

    // The message is shown under the field and again in the step summary, so we check the first one
    await expect(page.getByText('Title must be at least 5 characters').first()).toBeVisible();
    // Still on step 1: its heading is shown and step 2 is not
    await expect(page.getByRole('heading', { name: 'Basic Information', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Location Details', exact: true })).toBeHidden();
  });
});

test.describe('My Requests', () => {
  test('shows a newly submitted request as Submitted', async ({ page }) => {
    const title = uniqueTitle('Broken street light');

    await loginAs(page, 'Citizen');
    await submitRequest(page, title); // ends on My Requests

    await searchMyRequests(page, title);

    // Exactly one row: our unique title, and its status is Submitted
    const rows = requestRows(page);
    await expect(rows).toHaveCount(1);
    await expect(rows).toContainText(title);
    await expect(rows.getByText('Submitted', { exact: true })).toBeVisible();
  });

  test('opens the details of a request from the list', async ({ page }) => {
    const title = uniqueTitle('Broken street light');

    await loginAs(page, 'Citizen');
    await submitRequest(page, title); // ends on My Requests

    await searchMyRequests(page, title);
    const row = requestRows(page).filter({ hasText: title });
    await row.getByRole('button', { name: 'View Details' }).click();

    // The details page shows the request's title as a heading
    await expect(page).toHaveURL(/\/request\//);
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
  });
});
