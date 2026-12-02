import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

test('a client admin invites a member, changes their access and removes them', async ({ page }) => {
  const phone = `+23480${Date.now().toString().slice(-8)}`;

  await signIn(page);
  await page.goto('/access');
  await page.getByRole('link', { name: 'Invite member' }).click();

  await page.getByRole('button', { name: 'Add to workspace' }).click();
  await expect(page.getByText('Enter their first name.')).toBeVisible();

  await page.getByLabel('First name').fill('Zainab');
  await page.getByLabel('Last name').fill('Invitee');
  await page.getByLabel('Phone').fill(phone);
  await page.getByRole('radio', { name: /^Buyer or auditor/ }).check({ force: true });
  await page.getByRole('button', { name: 'Add to workspace' }).click();

  await expect(page.getByText('Zainab Invitee is now a member.')).toBeVisible();

  const level = page.getByLabel('Access level for Zainab Invitee');
  await expect(level).toHaveValue('buyer_auditor');
  await level.selectOption('producer');
  await page.reload();
  await expect(page.getByLabel('Access level for Zainab Invitee')).toHaveValue('producer');

  await page.getByRole('button', { name: 'Remove Zainab Invitee' }).click();
  await expect(page.getByText('Remove Zainab Invitee?')).toBeVisible();
  await page.getByRole('button', { name: 'Remove', exact: true }).click();
  await expect(page.getByText('Zainab Invitee', { exact: true })).toHaveCount(0);
});

test('members who are not client admins cannot invite', async ({ page }) => {
  await signIn(page, 'buyer@agrobays.test');
  await page.goto('/access/invite');

  await expect(page.getByRole('heading', { name: 'Invite member' })).toHaveCount(0);
});

test('buyers do not see the access page', async ({ page }) => {
  await signIn(page, 'buyer@agrobays.test');

  await expect(page.getByRole('link', { name: 'Access and workspace' })).toHaveCount(0);
});
