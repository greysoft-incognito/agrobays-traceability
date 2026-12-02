import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

test('an operator files an EU package with TRACES and fetches its reference', async ({ page }) => {
  await signIn(page);
  await page.goto('/documents?doc=doc_818');

  await expect(page.getByText('Not filed')).toBeVisible();
  await page.getByRole('link', { name: 'File with EU TRACES' }).click();
  await expect(page.getByRole('heading', { name: 'File with EU TRACES' })).toBeVisible();

  await page.getByRole('button', { name: 'File with EU TRACES' }).click();
  await expect(page.getByText('Choose what the shipment is.')).toBeVisible();

  await page.getByText('Export from the EU', { exact: true }).click();
  await page.getByLabel('Border country').fill('nl');
  await page.getByRole('button', { name: 'File with EU TRACES' }).click();

  await expect(page.getByText('EDD-2026-000818 is queued')).toBeVisible();
  const filing = page.getByRole('listitem').filter({ hasText: 'EDD-2026-000818' });
  await expect(filing).toContainText('Waiting for reference');

  await filing.getByRole('button', { name: 'Check now' }).click();
  await expect(page.getByText('Checked with the authority.')).toBeVisible();
  await expect(filing).toContainText('Registered');
  await expect(filing).toContainText('26NGQ000818');
});

test('a filing TRACES refused is sent again', async ({ page }) => {
  await signIn(page);
  await page.goto('/submissions?status=failed');

  const filing = page.getByRole('listitem').filter({ hasText: 'EDD-2026-000819' });
  await expect(filing).toContainText('authentication key does not match');

  await filing.getByRole('button', { name: 'Send again' }).click();
  await expect(page.getByText('Sent to the queue again.')).toBeVisible();

  await page.getByRole('link', { name: 'All', exact: true }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'EDD-2026-000819' })).toContainText(
    'Waiting for reference',
  );
});

test('a client admin replaces the TRACES credentials', async ({ page }) => {
  await signIn(page);
  await page.goto('/workspace?tab=filing');

  await expect(page.getByText('Ready to file')).toBeVisible();
  await page.getByRole('link', { name: 'Replace' }).click();

  await page.getByLabel('Environment').selectOption('production');
  await page.getByLabel('EU Login username').fill('n00prod1');
  await page.getByRole('button', { name: 'Save credentials' }).click();
  await expect(page.getByText('Paste the authentication key.')).toBeVisible();
  await expect(page.getByLabel('EU Login username')).toHaveValue('n00prod1');

  await page.getByLabel('Authentication key').fill('secret-key');
  await page.getByRole('button', { name: 'Save credentials' }).click();

  await expect(page.getByText('Saved the credentials.')).toBeVisible();
  await expect(page.getByText('Files to production')).toBeVisible();
});

test('buyers cannot file or see filings', async ({ page }) => {
  await signIn(page, 'buyer@agrobays.test');
  await page.goto('/documents?doc=doc_818');

  await expect(page.getByRole('link', { name: 'Filings' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'File with EU TRACES' })).toHaveCount(0);

  await page.goto('/submissions');
  await expect(page.getByRole('heading', { name: 'Nothing here' })).toBeVisible();
});
