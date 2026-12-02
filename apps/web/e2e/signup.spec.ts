import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

// Sign-ups are a platform-wide switch in the shared mock, so the whole story runs in one test.
test('sign-ups open, a new account waits for an invite, then sign-ups close', async ({
  page,
  browser,
}) => {
  const visitor = await browser.newPage();

  await visitor.goto('/signup');
  await expect(visitor.getByRole('heading', { name: 'Sign-ups are by invite' })).toBeVisible();
  await visitor.goto('/login');
  await expect(visitor.getByRole('link', { name: 'Create an account' })).toHaveCount(0);

  await signIn(page);
  await page.goto('/settings/access');
  await page.getByRole('switch', { name: 'Open sign-ups' }).check({ force: true });
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Settings saved.')).toBeVisible();

  await visitor.reload();
  await visitor.getByRole('link', { name: 'Create an account' }).click();
  await expect(visitor.getByRole('heading', { name: 'Create an account' })).toBeVisible();

  await visitor.getByLabel('Full name').fill('Amina Bello');
  await visitor.getByLabel('Work email').fill('obi@agrobays.test');
  await visitor.getByLabel('Password', { exact: true }).fill('short');
  await visitor.getByRole('button', { name: 'Create account' }).click();
  await expect(visitor.getByText('Use at least 8 characters.')).toBeVisible();

  await visitor.getByLabel('Password', { exact: true }).fill('long enough');
  await visitor.getByLabel('Confirm password').fill('long enough');
  await visitor.getByRole('button', { name: 'Create account' }).click();
  await expect(visitor.getByText('The email address has already been taken.')).toBeVisible();

  const email = `amina.${Date.now()}@agrobays.test`;
  await visitor.getByLabel('Work email').fill(email);
  await visitor.getByLabel('Password', { exact: true }).fill('long enough');
  await visitor.getByLabel('Confirm password').fill('long enough');
  await visitor.getByRole('button', { name: 'Create account' }).click();
  await expect(visitor.getByRole('heading', { name: 'Waiting for an invite' })).toBeVisible();

  await visitor.getByRole('button', { name: 'Check again' }).click();
  await expect(visitor.getByText('No workspace yet.')).toBeVisible();

  await visitor.getByRole('button', { name: 'Sign out' }).click();
  await expect(visitor).toHaveURL(/\/login$/);

  await visitor.getByLabel('Work email').fill(email);
  await visitor.getByLabel('Password', { exact: true }).fill('long enough');
  await visitor.getByRole('button', { name: 'Sign in' }).click();
  await expect(visitor.getByRole('heading', { name: 'Waiting for an invite' })).toBeVisible();
  await visitor.getByRole('button', { name: 'Sign out' }).click();
  await expect(visitor).toHaveURL(/\/login$/);

  await page.getByRole('switch', { name: 'Open sign-ups' }).uncheck({ force: true });
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Settings saved.')).toBeVisible();

  await visitor.goto('/signup');
  await expect(visitor.getByRole('heading', { name: 'Sign-ups are by invite' })).toBeVisible();
  await visitor.close();
});
