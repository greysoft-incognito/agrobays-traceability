import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

test('workspace pages send visitors without a session to login', async ({ page }) => {
  await page.goto('/access');

  await expect(page).toHaveURL(/\/login\?next=%2Faccess/);
});

test('wrong credentials show the API message', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Work email').fill('obi@agrobays.test');
  await page.getByLabel('Password').fill('wrong');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page.getByText('These credentials do not match our records.')).toBeVisible();
});

test('signing in lands on the requested page and keeps the token out of reach of scripts', async ({ page, context }) => {
  await page.goto('/registry');
  await page.getByLabel('Work email').fill('obi@agrobays.test');
  await page.getByLabel('Password').fill('password');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL(/\/registry/);

  const session = (await context.cookies()).find((cookie) => cookie.name === 'agb_session');

  expect(session?.httpOnly).toBe(true);
  expect(await page.evaluate(() => document.cookie)).not.toContain('agb_session');
});

test('signing out ends the session', async ({ page }) => {
  await signIn(page);
  await page.getByLabel(/Account menu/).click();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/login/);

  await page.goto('/');

  await expect(page).toHaveURL(/\/login/);
});

test('a session the API refuses goes to login once and drops the cookie', async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: 'agb_session', value: 'mock.revoked', url: baseURL! }]);

  await page.goto('/');

  await expect(page).toHaveURL(/\/login\?expired=1/);
  expect((await context.cookies()).find((cookie) => cookie.name === 'agb_session')).toBeUndefined();
});

test('signing out revokes the token, not only the cookie', async ({ page, context, baseURL }) => {
  await signIn(page);
  const token = (await context.cookies()).find((cookie) => cookie.name === 'agb_session')!.value;

  await page.getByLabel(/Account menu/).click();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page).toHaveURL(/\/login/);

  await context.addCookies([{ name: 'agb_session', value: token, url: baseURL! }]);
  await page.goto('/');

  await expect(page).toHaveURL(/\/login\?expired=1/);
});

test('signing in never redirects off the site', async ({ page }) => {
  await page.goto('/login?next=%2F%5Cexample.com');
  await page.getByLabel('Work email').fill('obi@agrobays.test');
  await page.getByLabel('Password').fill('password');
  await page.getByRole('button', { name: 'Sign in' }).click();

  await expect(page).toHaveURL(/^http:\/\/localhost:\d+\/$/);
});
