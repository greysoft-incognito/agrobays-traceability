import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

test('a platform admin sets up a client workspace and then suspends it', async ({ page }) => {
  const name = `Benue Yam Traders ${Date.now()}`;
  const slug = name.toLowerCase().replace(/\s+/g, '-');

  await signIn(page);
  await page.getByRole('link', { name: 'Workspaces' }).click();
  await expect(page.getByRole('heading', { name: 'Workspaces', level: 1 })).toBeVisible();
  await page.getByRole('link', { name: 'New workspace' }).click();

  await page.getByLabel('Name', { exact: true }).fill(name);
  await expect(page.getByLabel('Short name')).toHaveValue(slug);

  await page.getByRole('radio', { name: /^Maize/ }).check({ force: true });
  await page.getByRole('checkbox', { name: /^EU Deforestation/ }).check({ force: true });
  await page.getByLabel('Checked against by default').selectOption('eu-deforestation');
  await page.getByLabel('First name').fill('Terver');
  await page.getByRole('button', { name: 'Create workspace' }).click();
  await expect(
    page.getByText('Enter an email or a phone number so they can sign in.'),
  ).toBeVisible();

  await page.getByLabel('Email', { exact: true }).fill('terver@benue.test');
  await page.getByRole('button', { name: 'Create workspace' }).click();

  await expect(page.getByRole('heading', { name, level: 1 })).toBeVisible();
  await expect(page.getByText('Workspace created.')).toBeVisible();
  await expect(page.getByLabel('Checked against by default')).toHaveValue('eu-deforestation');

  await page.getByLabel('Add a profile').selectOption('us-food-safety');
  await page.getByRole('button', { name: 'Enable profile' }).click();
  await expect(page.getByText('Profile enabled.')).toBeVisible();
  await expect(page.getByText('Every published profile is enabled.')).toBeVisible();

  await page.getByRole('radio', { name: /^Suspended/ }).check({ force: true });
  await page.getByRole('button', { name: 'Save workspace' }).click();
  await expect(page.getByText('Workspace saved.')).toBeVisible();

  await page.goto(`/admin/workspaces?status=suspended&search=${encodeURIComponent(name)}`);
  await expect(page.getByRole('link', { name: new RegExp(name) })).toBeVisible();
  await page.goto(`/admin/workspaces?status=active&search=${encodeURIComponent(name)}`);
  await expect(page.getByText(`No workspace matches “${name}”.`)).toBeVisible();
});

test('a taken short name is refused', async ({ page }) => {
  await signIn(page);
  await page.goto('/admin/workspaces/new');

  await page.getByLabel('Name', { exact: true }).fill('Another eggs client');
  await page.getByLabel('Short name').fill('eggs-agrobays');
  await page.getByLabel('First name').fill('Ada');
  await page.getByLabel('Phone', { exact: true }).fill('+2348030000099');
  await page.getByRole('button', { name: 'Create workspace' }).click();

  await expect(page.getByText('The slug has already been taken.')).toBeVisible();
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Another eggs client');
});

test('members who are not platform admins cannot manage workspaces', async ({ page }) => {
  await signIn(page, 'buyer@agrobays.test');

  await expect(page.getByRole('link', { name: 'Workspaces' })).toHaveCount(0);

  await page.goto('/admin/workspaces');
  await expect(page.getByRole('heading', { name: 'Nothing here' })).toBeVisible();
});
