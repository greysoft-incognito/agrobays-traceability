import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==',
  'base64',
);

test('a fact is recorded with a photo as evidence and the photo opens', async ({ page }) => {
  await signIn(page);
  await page.goto('/registry/actors/act_31');

  await page.getByLabel('What you are recording').selectOption({ label: 'Flock size' });
  await page.getByLabel('Value', { exact: true }).fill('1250');
  await page
    .getByLabel(/Add a photo or PDF/)
    .setInputFiles({ name: 'flock.png', mimeType: 'image/png', buffer: png });
  await expect(page.getByText('flock.png')).toBeVisible();
  await page.getByRole('button', { name: 'Record fact' }).click();
  await expect(page.getByText('Flock size recorded.')).toBeVisible();

  const evidence = page
    .getByRole('listitem')
    .filter({ hasText: '1250' })
    .getByRole('link', { name: 'Evidence' });
  const href = await evidence.getAttribute('href');
  const response = await page.request.get(href!);

  expect(response.headers()['content-type']).toBe('image/png');
});

test('a file that is not a photo or PDF is refused', async ({ page }) => {
  await signIn(page);
  await page.goto('/registry/actors/act_31');

  await page.getByLabel('What you are recording').selectOption({ label: 'Flock size' });
  await page.getByLabel('Value', { exact: true }).fill('1300');
  await page
    .getByLabel(/Add a photo or PDF/)
    .setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') });
  await page.getByRole('button', { name: 'Record fact' }).click();

  await expect(page.getByText('Attach a photo or a PDF.')).toBeVisible();
});

test('reviewers see the photos captured with a flagged event', async ({ page }) => {
  await signIn(page);
  await page.goto('/review');

  const photo = page.getByRole('img', { name: 'packing-line.png' });
  await expect(photo).toBeVisible();
  expect(await photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
});
