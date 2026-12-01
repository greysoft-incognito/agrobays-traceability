import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

test('certificates download as the API file, PDF and JSON', async ({ page }) => {
  await signIn(page);

  const pdf = await page.request.get('/documents/doc_814/download?format=pdf');
  const json = await page.request.get('/documents/doc_814/download?format=json');

  expect(pdf.headers()['content-type']).toBe('application/pdf');
  expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-');
  expect(json.headers()['x-content-hash']).toMatch(/^[0-9a-f]{64}$/);
  expect(await json.json()).toMatchObject({ number: 'DMC-2026-000814' });
});

test('buyers read documents but do not see validation', async ({ page }) => {
  await signIn(page, 'buyer@agrobays.test');

  await expect(page.getByRole('link', { name: 'Documents' }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: /validation/i })).toHaveCount(0);

  await page.goto('/validation');
  await expect(
    page.getByRole('heading', { name: 'Validation is run by the workspace team' }),
  ).toBeVisible();
});
