import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

test('a client admin turns public lookup off and on again', async ({ page }) => {
  await signIn(page);
  await page.getByRole('link', { name: 'Workspace setup' }).click();

  const lookup = page.getByRole('switch', { name: /Public crate lookup/ });
  await expect(lookup).toBeChecked();

  await lookup.uncheck({ force: true });
  await page.getByRole('button', { name: 'Save workspace' }).click();
  await expect(page.getByText('Workspace saved.')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('switch', { name: /Public crate lookup/ })).not.toBeChecked();

  await page.getByRole('switch', { name: /Public crate lookup/ }).check({ force: true });
  await page.getByRole('button', { name: 'Save workspace' }).click();
  await expect(page.getByText('Workspace saved.')).toBeVisible();
});

test('staff add a commodity and then change its grades', async ({ page }) => {
  const key = `cassava-${Date.now()}`;

  await signIn(page);
  await page.goto('/workspace?tab=commodities');
  await page.getByRole('link', { name: 'Add commodity' }).click();

  await page.getByLabel('Name', { exact: true }).fill('Cassava');
  await page.getByLabel('Key', { exact: true }).fill(key);
  await page.getByRole('button', { name: 'Add commodity' }).click();
  await expect(page.getByText('Enter the unit it is counted in.')).toBeVisible();
  await expect(page.getByLabel('Key', { exact: true })).toHaveValue(key);

  await page.getByLabel('Counted in').fill('bag');
  await page.getByLabel(/^Grades/).fill('fresh, dried');
  await page.getByRole('button', { name: 'Add commodity' }).click();
  await expect(page.getByText('Saved Cassava.')).toBeVisible();

  await page.getByRole('link', { name: 'Edit' }).last().click();
  await expect(page.getByLabel('Counted in')).toBeDisabled();
  await page.getByLabel(/^Grades/).fill('fresh, dried, chips');
  await page.getByRole('button', { name: 'Save commodity' }).click();
  await expect(page.getByText('Saved Cassava.')).toBeVisible();
  await expect(page.getByText('chips', { exact: true })).toBeVisible();
});

test('staff add a choice field, add a choice later, and cannot edit a profile’s field', async ({ page }) => {
  const key = `storage.humidity_${Date.now()}`;

  await signIn(page);
  await page.goto('/workspace?tab=fields');
  await expect(page.getByText('From EU Deforestation')).toBeVisible();
  await expect(page.getByRole('link', { name: /eudr\.plot_area_ha/ })).toHaveCount(0);

  await page.getByRole('link', { name: 'Add field' }).click();
  await page.getByLabel('Label', { exact: true }).fill('Storage humidity');
  await page.getByLabel('Key', { exact: true }).fill(key);
  await page.getByLabel('Kind of value').selectOption('enum');
  await page.getByRole('button', { name: 'Add field' }).click();
  await expect(page.getByText('List the choices, separated by commas.')).toBeVisible();

  await page.getByLabel('Choices').fill('dry, damp');
  await page.getByRole('button', { name: 'Add field' }).click();
  await expect(page.getByText('Saved Storage humidity.')).toBeVisible();

  await page.getByRole('link', { name: new RegExp(key.replace('.', '\\.')) }).click();
  await expect(page.getByLabel('Kind of value')).toBeDisabled();
  await page.getByLabel(/^Add choices/).fill('wet');
  await page.getByRole('button', { name: 'Save field' }).click();
  await expect(page.getByText('Saved Storage humidity.')).toBeVisible();
  await expect(page.getByRole('link', { name: new RegExp(key.replace('.', '\\.')) })).toContainText('wet');
});

test('buyers have no workspace setup', async ({ page }) => {
  await signIn(page, 'buyer@agrobays.test');

  await expect(page.getByRole('link', { name: 'Workspace setup' })).toHaveCount(0);

  await page.goto('/workspace');
  await expect(page.getByRole('heading', { name: 'Nothing here' })).toBeVisible();
});
