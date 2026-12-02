import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

const png = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==',
  'base64',
);

test('a platform admin rewords the crate page and puts it back', async ({ page }) => {
  await signIn(page);
  await page.getByRole('link', { name: 'Templates' }).click();
  await page.getByRole('link', { name: /Public crate page/ }).click();

  const heading = page.getByLabel('Journey heading');
  await heading.fill('Where it has been');
  await expect(page.getByRole('button', { name: 'Use default' })).toBeVisible();
  await page.getByRole('button', { name: 'Save template' }).click();
  await expect(page.getByText('Template saved.')).toBeVisible();

  await page.goto('/c/AB-2291');
  await expect(page.getByRole('heading', { name: 'Where it has been' })).toBeVisible();

  await page.goto('/admin/templates?template=crate_page');
  await expect(page.getByLabel('Journey heading')).toHaveValue('Where it has been');
  await page.getByRole('button', { name: 'Reset all to default' }).click();
  await expect(page.getByText('Every field is back to its default.')).toBeVisible();
  await expect(page.getByLabel('Journey heading')).toHaveValue('Its journey');

  await page.goto('/c/AB-2291');
  await expect(page.getByRole('heading', { name: 'Its journey' })).toBeVisible();
});

test('a text over its limit is refused', async ({ page }) => {
  await signIn(page);
  await page.goto('/admin/templates?template=certificate');

  await page.getByLabel('Verify link heading').evaluate((input: HTMLInputElement) => {
    input.removeAttribute('maxlength');
  });
  await page.getByLabel('Verify link heading').fill('x'.repeat(61));
  await page.getByRole('button', { name: 'Save template' }).click();

  await expect(page.getByText('Use at most 60 characters.')).toBeVisible();
});

test('a platform admin uploads the certificate logo and removes it', async ({ page }) => {
  await signIn(page);
  await page.goto('/admin/templates?template=certificate');

  await page
    .getByLabel(/Choose an image/)
    .setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: png });
  await page.getByRole('button', { name: 'Upload image' }).click();
  await expect(page.getByText('Image saved.')).toBeVisible();

  const logo = page.getByRole('img', { name: 'Logo in use' });
  await expect(logo).toBeVisible();
  expect(await logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1);

  await page.getByRole('button', { name: 'Remove image' }).click();
  await expect(page.getByText('Image removed.')).toBeVisible();
  await expect(page.getByRole('img', { name: 'Logo in use' })).toHaveCount(0);
});

test('members who are not platform admins have no templates', async ({ page }) => {
  await signIn(page, 'buyer@agrobays.test');

  await expect(page.getByRole('link', { name: 'Templates' })).toHaveCount(0);

  await page.goto('/admin/templates');
  await expect(page.getByRole('heading', { name: 'Nothing here' })).toBeVisible();
});
