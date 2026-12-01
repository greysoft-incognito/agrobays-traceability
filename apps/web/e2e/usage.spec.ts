import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

test('a client admin sees this month’s devices and past charges', async ({ page }) => {
  await signIn(page);
  await page.getByRole('link', { name: 'Usage and billing' }).click();

  await expect(page.getByText('December 2026 · in progress')).toBeVisible();
  await expect(page.getByText('14', { exact: true })).toBeVisible();
  await expect(page.getByText('NGN 21,000.00')).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'November 2026' })).toContainText('12 devices');
});

test('a platform admin compares workspaces for a month', async ({ page }) => {
  await signIn(page);
  await page.goto('/admin/workspaces');
  await page.getByRole('link', { name: 'Usage', exact: true }).click();

  await page.getByLabel('Month').fill('2026-11');
  await page.getByRole('button', { name: 'Show' }).click();

  await expect(page.getByRole('heading', { name: 'November 2026' })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Kano Grain Aggregators' })).toContainText('17 devices');
});

test('buyers have no usage page', async ({ page }) => {
  await signIn(page, 'buyer@agrobays.test');

  await expect(page.getByRole('link', { name: 'Usage and billing' })).toHaveCount(0);

  await page.goto('/usage');
  await expect(page.getByRole('heading', { name: 'Nothing here' })).toBeVisible();
});
