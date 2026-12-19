# Fixes · Checkpoint 2

Fill in one section per broken test. Two or three sentences each are enough.

## Broken test 1 · `tests/broken/login-header.spec.ts`

**What I saw (the error):**
In Chromium and Firefox the click on Login failed with `strict mode violation: getByRole('button', { name: 'Login' }) resolved to 6 elements`.

**Root cause (why it failed):**
The role name is matched as a substring by default, and the five demo-account buttons are named "Prefill **login** form with ...", so the locator matched the Login button plus five others.
Behind it there was a second problem: the test waited a fixed 500 ms and then checked the header once with `isVisible()` + `toBe(true)`, which does not retry and fails whenever the header takes longer than 500 ms.

**Fix (what I changed and why this is the right fix):**
I added `exact: true`, so the locator matches only the button whose whole name is "Login".
I replaced the sleep and the one-time check with the web-first assertion `await expect(page.getByRole('banner')).toBeVisible()`, which waits exactly as long as needed and no longer.

## Broken test 2 · `tests/broken/my-requests.spec.ts`

**What I saw (the error):**
Run on its own (`-g "Submitted"`) the second test failed with `locator.fill: value: expected string, got undefined` on the search box.

**Root cause (why it failed):**
The two tests shared the variable `createdTitle`, and only the first test gave it a value, so the second test depended on the first one running before it in the same worker.
When it runs alone, or in another worker (the config has `fullyParallel: true`, and every worker loads its own copy of the file), `createdTitle` is `undefined`. That is why it sometimes passed and sometimes did not.

**Fix (what I changed and why this is the right fix):**
I removed the shared variable: each test now creates its own request with its own `uniqueTitle()` through the `submitRequest` helper, so every test is independent and can run alone, in any order and in parallel.
The second test now also checks that exactly one row has the title (`toHaveCount(1)`) instead of taking `.first()`, which could hide duplicates.

## Known flake · Firefox, step 3 of the wizard

In one full `npm run check` (both browsers, 5 rounds), 1 run out of 90 failed: in Firefox, the Next click on step 3 (Contact Information) did not move the wizard to step 4. The fields were filled correctly and no validation error was shown.
Chromium passed every time, and the next full `npm run check` passed 90/90.
I did not hide it with retries or longer timeouts. It looks like Firefox sometimes loses a click on this MUI wizard.
