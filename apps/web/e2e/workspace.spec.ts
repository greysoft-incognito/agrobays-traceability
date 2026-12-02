import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

test.beforeEach(async ({ page }) => {
  await signIn(page);
});

test('command center shows the week and what needs attention', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Command center' })).toBeVisible();
  await expect(page.getByText('Rigasa Poultry is not verified')).toBeVisible();
});

test('top bar search opens a batch genealogy', async ({ page }) => {
  await page.getByRole('searchbox').or(page.getByPlaceholder('Search batch or crate code')).fill('ab-2291');
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/genealogy\/AB-2291/);
  await expect(page.getByRole('heading', { name: /AB-2291/ }).first()).toBeVisible();
});

test('buyer view hides producer names across the genealogy page', async ({ page }) => {
  await page.goto('/genealogy/AB-2291?view=buyer');

  await expect(page.getByText('Hidden (ACT-7Q2)')).toBeVisible();
  await expect(page.locator('main')).not.toContainText('Danjuma');
});

test('a batch that meets its profile produces a certificate', async ({ page }) => {
  await page.goto('/validation?batch=AB-2291');
  await page.getByRole('button', { name: 'Generate movement certificate' }).click();

  await expect(page).toHaveURL(/\/documents\?doc=/);
  await expect(page.getByRole('heading', { name: 'Domestic Movement Certificate' })).toBeVisible();
});

test('a batch with gaps explains each gap and offers no certificate', async ({ page }) => {
  await page.goto('/validation?batch=AB-2360');

  await expect(page.getByText('AB-2360 has 2 gaps')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Generate movement certificate' })).toHaveCount(0);
});

test('the origins tab draws the map', async ({ page }) => {
  await page.goto('/registry?tab=origins');

  await expect(page.locator('.maplibregl-marker').nth(3)).toBeVisible();
});
