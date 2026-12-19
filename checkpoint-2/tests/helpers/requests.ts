import { type Page, test, expect } from '@playwright/test';

/**
 * A title no other test (or earlier run) has used, so tests never find each other's data.
 * Example: uniqueTitle('Broken street light') -> "Broken street light mj3k2x1a-0"
 */
export function uniqueTitle(prefix = 'Test request'): string {
  return `${prefix} ${Date.now().toString(36)}-${test.info().workerIndex}`;
}

/**
 * TODO (SCENARIO.md, step 1): submit a valid service request through the New Request wizard.
 * The citizen must already be logged in. When the function returns, the request is saved.
 *
 * Hints:
 * - Open the wizard with the "New Request" link in the header. It has 5 steps; "Next" moves on, the last step has "Submit Request".
 * - Description: at least 30 characters, or the portal refuses to submit.
 * - Category is a Material UI select: click the combobox, then the option (as in session 16).
 * - Step 4 needs the "I agree to the terms and conditions" checkbox.
 * - "Saved" means you SEE it: the success message, then the redirect to /citizen/requests.
 */
export async function submitRequest(page: Page, title: string): Promise<void> {
  await test.step('open the New Request wizard', async () => {
    await page.getByRole('banner').getByRole('link', { name: 'New Request' }).click();
    await expect(page.getByRole('heading', { name: 'Basic Information', exact: true })).toBeVisible();
  });
// Step 1: Basic Information
  await test.step('step 1: Basic Information', async () => {
    const description = 'The street light in front of number 12 has not been working for three days now';
    const category = 'Roads & Infrastructure';

    await page.getByRole('textbox', { name: 'Request Title' }).fill(title);
    await page.getByRole('textbox', { name: 'Description' }).fill(description);
    // The Category select has no accessible name, but it is the only combobox on step 1
    await page.getByRole('combobox').click();
    await page.getByRole('option', { name: category }).click();
    await expect(page.getByRole('combobox')).toHaveText(category);

    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.getByRole('heading', { name: 'Location Details', exact: true })).toBeVisible();
  });
// Step 2: Location Details
  await test.step('step 2: Location Details', async () => {
    const streetAddress = '12 Vitosha Boulevard';
    const city = 'Sofia';
    const postalCode = '1000';
    const locationDescription = 'In front of the bakery, next to the bus stop';
    const latitude = '42.6977';
    const longitude = '23.3219';

    await page.getByRole('textbox', { name: 'Street Address' }).fill(streetAddress);
    await page.getByRole('textbox', { name: 'City' }).fill(city);
    await page.getByRole('textbox', { name: 'Postal Code' }).fill(postalCode);
    await page.getByRole('textbox', { name: 'Location Description' }).fill(locationDescription);
    // The map fills the coordinates a little later; filling them ourselves means we don't depend on it
    await page.getByRole('spinbutton', { name: 'GPS Coordinates' }).fill(latitude);
    await page.getByRole('spinbutton', { name: 'Longitude' }).fill(longitude);

    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.getByRole('heading', { name: 'Contact Information', exact: true })).toBeVisible();
  });
// Step 3: Contact Information
  await test.step('step 3: Contact Information', async () => {
    const email = 'john@example.com';
    const phone = '0888123456';

    await page.getByRole('textbox', { name: 'Email' }).fill(email);
    await page.getByRole('textbox', { name: 'Phone' }).fill(phone);

    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.getByRole('heading', { name: 'Additional Details', exact: true })).toBeVisible();
  });
// Step 4: Additional Details
  await test.step('step 4: Additional Details', async () => {
    const termsCheckbox = page.getByRole('checkbox', { name: 'I agree to the terms and conditions' });

    await termsCheckbox.check();
    await expect(termsCheckbox).toBeChecked();

    await page.getByRole('button', { name: 'Next' }).click();
    await expect(page.getByRole('heading', { name: 'Review Your Request' })).toBeVisible();
  });
// Step 5: Review and Submit
  await test.step('step 5: Review and submit', async () => {
    const successMessage = 'Your service request has been submitted successfully! Redirecting...';

    // The review page shows the title we typed on step 1
    await expect(page.getByText(title)).toBeVisible();
    await page.getByRole('button', { name: 'Submit Request' }).click();

    // "Saved" means we SEE it: the success message, then the redirect to My Requests (~2 s later)
    await expect(page.getByText(successMessage).first()).toBeVisible();
    await expect(page).toHaveURL('/citizen/requests', { timeout: 10_000 });
  });
}
