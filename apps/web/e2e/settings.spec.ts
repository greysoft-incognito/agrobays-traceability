import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

test('a platform admin turns sign-ups on and back off', async ({ page }) => {
  await signIn(page);
  await page.getByRole('link', { name: 'Settings' }).click();

  await expect(page.getByRole('heading', { name: 'Sign-up and sign-in' })).toBeVisible();

  const signUps = page.getByRole('switch', { name: 'Open sign-ups' });
  await expect(signUps).not.toBeChecked();

  await signUps.check({ force: true });
  await expect(page.getByText('You have unsaved changes.')).toBeVisible();
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Settings saved.')).toBeVisible();

  await page.reload();
  await expect(page.getByRole('switch', { name: 'Open sign-ups' })).toBeChecked();

  await page.getByRole('switch', { name: 'Open sign-ups' }).uncheck({ force: true });
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Settings saved.')).toBeVisible();
  await expect(page.getByRole('switch', { name: 'Open sign-ups' })).not.toBeChecked();
});

test('a value the server rejects stays in the form with its error', async ({ page }) => {
  await signIn(page);
  await page.goto('/settings/general');

  await page.getByLabel('Support email').fill('not-an-email');
  await page.getByRole('button', { name: 'Save changes' }).click();

  await expect(page.getByText('Some values need fixing.')).toBeVisible();
  await expect(page.getByLabel('Support email')).toHaveValue('not-an-email');
});

test('members who are not platform admins get no settings page', async ({ page }) => {
  await signIn(page, 'buyer@agrobays.test');

  await expect(page.getByRole('link', { name: 'Settings' })).toHaveCount(0);

  await page.goto('/settings');
  await expect(page.getByRole('heading', { name: 'Nothing here' })).toBeVisible();
  await expect(page.getByRole('switch')).toHaveCount(0);
});

test('limits above their maximum are refused and valid ones save', async ({ page }) => {
  await signIn(page);
  await page.goto('/settings/limits');

  const timeout = page.getByLabel('Query timeout');
  await expect(timeout).toHaveValue('30');
  await expect(page.getByLabel('Field download limit')).toHaveValue('500');

  await timeout.fill('301');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Some values need fixing.')).toBeVisible();

  await timeout.fill('30');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Settings saved.')).toBeVisible();
});

test('a platform admin sets who gets operations alerts and the device price', async ({ page }) => {
  await signIn(page);
  await page.goto('/settings/operations');

  await page.getByLabel('Alert emails').fill('ops@agrobays.test, oncall@agrobays.test');
  await page.getByLabel('Alert phone numbers').fill('+2348012345678');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Settings saved.')).toBeVisible();

  await page.goto('/settings/billing');
  await expect(page.getByLabel('Currency')).toHaveValue('NGN');

  await page.getByLabel('Price per active device').fill('1500.50');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Settings saved.')).toBeVisible();

  await page.reload();
  await expect(page.getByLabel('Price per active device')).toHaveValue('1500.5');
});
