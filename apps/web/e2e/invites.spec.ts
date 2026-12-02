import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

const password = 'long enough';

test('a code admits people while sign-ups are closed and places them in its workspace', async ({
  page,
  browser,
}) => {
  await signIn(page);
  await page.goto('/admin/invites');
  await page.getByRole('link', { name: 'Generate codes' }).click();

  await page.getByLabel('How many codes').fill('3');
  await page.getByLabel('People per code').fill('2');
  await page
    .getByLabel('Add them to a workspace')
    .selectOption({ label: 'Kano Grain Aggregators' });
  await page.getByRole('button', { name: 'Generate codes' }).click();

  await expect(page.getByText('3 codes ready')).toBeVisible();
  const code = (await page.getByRole('status').locator('li').first().innerText()).trim();

  await page.getByRole('link', { name: 'View batch' }).click();
  await expect(page.getByText(code)).toBeVisible();
  await expect(page.getByText('0 of 2 used')).toHaveCount(3);

  const visitor = await browser.newPage();
  // Another spec toggles open sign-ups on the shared mock, so the code goes in through the URL.
  await visitor.goto(`/signup?invite=${code.toLowerCase()}`);
  await expect(visitor.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  await expect(visitor.getByText('Kano Grain Aggregators')).toBeVisible();

  await visitor.getByLabel('Full name').fill('Halima Garba');
  await visitor.getByLabel('Work email').fill(`halima.${Date.now()}@agrobays.test`);
  await visitor.getByLabel('Password', { exact: true }).fill(password);
  await visitor.getByLabel('Confirm password').fill(password);
  await visitor.getByRole('button', { name: 'Create account' }).click();
  await expect(visitor).toHaveURL(/\/$/);
  await visitor.close();

  await page.reload();
  await expect(page.getByText('1 of 2 used')).toBeVisible();
});

test('an emailed invite fixes the address and a withdrawn code stops working', async ({
  page,
  browser,
}) => {
  const visitor = await browser.newPage();
  await visitor.goto('/signup?invite=EMAILTOKEN2ABCDEFGHJKLMN');
  await expect(visitor.getByRole('heading', { name: 'Create your account' })).toBeVisible();
  await expect(visitor.getByLabel('Work email')).toHaveValue('chioma.eze@freshfarms.ng');
  await expect(visitor.getByLabel('Work email')).toHaveAttribute('readonly', '');

  await signIn(page);
  await page.goto('/admin/invites/new?kind=email');
  await page
    .getByLabel('Email addresses')
    .fill('new.person@example.com, obi@agrobays.test\nbad-address');
  await page.getByRole('button', { name: /Send 2 invites/ }).click();
  await expect(page.getByText('Check bad-address.')).toBeVisible();

  await page
    .getByLabel('Email addresses')
    .fill(`guest.${Date.now()}@example.com, obi@agrobays.test`);
  await page.getByRole('button', { name: /Send 2 invites/ }).click();
  await expect(page.getByText('1 invite sent')).toBeVisible();
  await expect(page.getByRole('status').getByText('obi@agrobays.test')).toBeVisible();

  await page.goto('/admin/invites/new?kind=code');
  await page.getByLabel('How many codes').fill('1');
  await page.getByRole('button', { name: 'Generate codes' }).click();
  const code = (await page.getByRole('status').locator('li').first().innerText()).trim();

  await page.goto(`/admin/invites?kind=code&search=${code}`);
  await page.getByRole('button', { name: 'Withdraw invite' }).click();
  await page.getByRole('button', { name: 'Withdraw', exact: true }).click();
  await expect(page.getByText('Withdrawn', { exact: true })).toBeVisible();

  await visitor.goto(`/signup?invite=${code}`);
  await expect(visitor.getByRole('heading', { name: 'This invite does not work' })).toBeVisible();
  await visitor.close();
});
