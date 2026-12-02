import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

test('a client admin registers an actor, verifies them and records a fact', async ({ page }) => {
  const name = `Hassan Poultry ${Date.now().toString().slice(-5)}`;

  await signIn(page);
  await page.goto('/registry');
  await page.getByRole('link', { name: 'Register actor' }).click();

  await page.getByRole('button', { name: 'Register actor' }).click();
  await expect(page.getByText('Enter their legal or business name.')).toBeVisible();

  await page.getByLabel('Legal or business name').fill(name);
  await page.getByLabel(/^Phone/).fill('+2348031112222');
  await page.getByLabel(/^Site/).selectOption({ label: 'Igabi · SITE-IG' });
  await page.getByLabel('Document 1 type').fill('NIN');
  await page.getByLabel('Document 1 number').fill('12345678901');
  await page.getByRole('button', { name: 'Register actor' }).click();

  await expect(page.getByRole('heading', { name })).toBeVisible();
  await expect(page.getByText(/is registered as ACT-/)).toBeVisible();
  await expect(page.getByText('12345678901')).toBeVisible();

  await page.getByText('Verified', { exact: true }).click();
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Changes saved.')).toBeVisible();

  await page.getByLabel('What you are recording').selectOption({ label: 'Flock size' });
  await page.getByLabel('Value', { exact: true }).fill('850');
  await page.getByRole('button', { name: 'Record fact' }).click();
  await expect(page.getByText('Flock size recorded.')).toBeVisible();
  await expect(page.getByText(/^850 birds$/)).toBeVisible();
});

test('a client admin adds a site', async ({ page }) => {
  const name = `Zaria depot ${Date.now().toString().slice(-5)}`;

  await signIn(page);
  await page.goto('/registry?tab=sites');
  await page.getByRole('link', { name: 'Add site' }).click();

  await page.getByLabel('Name', { exact: true }).fill(name);
  await page.getByRole('radio', { name: /^Depot/ }).check({ force: true });
  await page.getByRole('button', { name: 'Add site' }).click();

  await expect(page.getByText(`${name} was added.`)).toBeVisible();
});

test('buyers cannot open actor records', async ({ page }) => {
  await signIn(page, 'buyer@agrobays.test');
  await page.goto('/registry');

  await expect(page.getByRole('link', { name: 'Register actor' })).toHaveCount(0);
  await page.goto('/registry/actors/new');
  await expect(page.getByRole('heading', { name: 'Register actor' })).toHaveCount(0);
});

test('a client admin maps a farm point by its coordinates', async ({ page }) => {
  const name = `North pen ${Date.now().toString().slice(-5)}`;

  await signIn(page);
  await page.goto('/registry/actors/act_31');
  await page.getByRole('link', { name: 'Register origin' }).click();

  await expect(page.getByLabel('Actor')).toHaveValue('act_31');
  await page.getByRole('button', { name: 'Register origin' }).click();
  await expect(page.getByText('Place the point on the map.')).toBeVisible();

  await page.getByLabel('Name', { exact: true }).fill(name);
  await page.getByLabel('Latitude').fill('10.47412');
  await page.getByLabel('Longitude').fill('7.41822');
  await page.getByLabel('Longitude').press('Enter');
  await page.getByRole('button', { name: 'Register origin' }).click();

  await expect(page.getByText(`${name} was added.`)).toBeVisible();
});

test('a client admin draws a plot boundary on the map', async ({ page }) => {
  const name = `Plot ${Date.now().toString().slice(-5)}`;

  await signIn(page);
  await page.goto('/registry/origins/new?actor=act_31');
  await page.getByLabel('Name', { exact: true }).fill(name);
  await page.getByRole('radio', { name: /^Plot boundary/ }).check({ force: true });

  const map = page.locator('canvas.maplibregl-canvas');
  await expect(map).toBeVisible();

  for (const position of [
    { x: 200, y: 120 },
    { x: 320, y: 140 },
    { x: 300, y: 260 },
  ]) {
    await map.click({ position });
  }

  await expect(page.getByText('Plot closed. Add more corners or save.')).toBeVisible();
  await page.getByRole('button', { name: 'Register origin' }).click();
  await expect(page.getByText(`${name} was added.`)).toBeVisible();
});
