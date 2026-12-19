import { test, expect } from '@playwright/test';
import { loginAs } from '../helpers/auth';
import { submitRequest, uniqueTitle } from '../helpers/requests';

// BROKEN TEST 2 (fixed, see FIXES.md)
// Before: the second test read a title that only the first test wrote into a shared variable.
// Now every test creates its own request with its own unique title, so the tests can run
// alone, in any order and in different workers.

test('citizen submits a broken street light request', async ({ page }) => {
  const title = uniqueTitle('Broken street light');
  await loginAs(page, 'Citizen');

  // submitRequest goes through all 5 wizard steps and waits for the success message
  // and the redirect to My Requests
  await submitRequest(page, title);

  await expect(page).toHaveURL('/citizen/requests');
});

test('the new request shows up in My Requests as Submitted', async ({ page }) => {
  // Arrange: this test creates its own request instead of using one from another test
  const title = uniqueTitle('Broken street light');
  await loginAs(page, 'Citizen');
  await submitRequest(page, title);

  // Act
  await page.getByPlaceholder('Search requests').fill(title);

  // Assert: exactly one row has our unique title, and it is Submitted
  const row = page.getByRole('row').filter({ hasText: title });
  await expect(row).toHaveCount(1);
  await expect(row).toContainText('Submitted');
});
