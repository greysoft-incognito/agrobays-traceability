import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

test('a client admin corrects a flagged event and it leaves the queue', async ({ page }) => {
  await signIn(page);
  await page.getByRole('link', { name: 'Flagged events' }).click();

  await expect(page.getByRole('heading', { name: 'Flagged events' })).toBeVisible();
  await page.getByRole('link', { name: /Dispatched DS-0057/ }).click();
  await expect(page.getByText('AB-2291 already left on DS-0055.')).toBeVisible();

  await page.getByRole('button', { name: 'Record correction' }).click();
  await expect(page.getByText('Say what was wrong, in a few words.')).toBeVisible();

  await page.getByLabel('Item 1').fill('AB-2293');
  await page.getByLabel('Reason for the correction').fill('Scanned the wrong crate');
  await page.getByRole('button', { name: 'Record correction' }).click();

  await expect(
    page.getByText('Correction recorded. The event passed the quantity checks.'),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: /Dispatched DS-0057/ })).toHaveCount(0);
});

test('a correction that changes nothing is refused', async ({ page }) => {
  await signIn(page);
  await page.goto('/review');
  await page.getByRole('link', { name: /Received AG-0191/ }).click();

  await page.getByLabel('Reason for the correction').fill('No change');
  await page.getByRole('button', { name: 'Record correction' }).click();

  await expect(page.getByText(/Change at least one value/)).toBeVisible();
});

test('buyers have no review queue', async ({ page }) => {
  await signIn(page, 'buyer@agrobays.test');

  await expect(page.getByRole('link', { name: 'Flagged events' })).toHaveCount(0);
});
