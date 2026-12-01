import { expect, test } from '@playwright/test';

test('anyone can trace a crate without signing in', async ({ page }) => {
  await page.goto('/c');
  await page.getByLabel('Crate code').fill('ab-2291');
  await page.getByRole('button', { name: 'Trace this crate' }).click();

  await expect(page).toHaveURL(/\/c\/AB-2291/);
  await expect(page.getByText('Traced to source')).toBeVisible();
  await expect(page.locator('body')).not.toContainText('Ibrahim');
});

test('an unknown crate code explains what to check', async ({ page }) => {
  await page.goto('/c/ZZ-0000');

  await expect(page.getByText('We could not find this crate')).toBeVisible();
});

test('pages cannot be framed by other sites', async ({ request }) => {
  const response = await request.get('/login');

  expect(response.headers()['x-frame-options']).toBe('DENY');
  expect(response.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(response.headers()['x-content-type-options']).toBe('nosniff');
});
