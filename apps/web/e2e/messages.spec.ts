import { expect, test } from '@playwright/test';
import { signIn } from './helpers';

test('a platform admin rewords the password reset email and text and puts them back', async ({
  page,
}) => {
  await signIn(page);
  await page.goto('/admin/templates');
  await page.getByRole('link', { name: 'Emails and SMS' }).click();
  await page.getByRole('link', { name: /Password reset code/ }).click();

  await page.getByLabel('Subject').fill('Your new :app_name password');
  await page.getByLabel('Body').fill('Hello :firstname,\n\n[Choose a password](:app_url/reset)');
  await page.getByRole('tab', { name: 'Preview' }).click();
  await expect(page.locator('.email-preview .md-button a')).toHaveText('Choose a password');

  await page.getByLabel('Text').fill('Reset code :code');
  await expect(page.getByText('16 / 320 · 1 text')).toBeVisible();
  await page.getByRole('button', { name: 'Save message' }).click();
  await expect(page.getByText('Message saved.')).toBeVisible();

  await page.reload();
  await expect(page.getByLabel('Subject')).toHaveValue('Your new :app_name password');
  await expect(page.getByLabel('Text')).toHaveValue('Reset code :code');
  await expect(page.getByRole('link', { name: /Password reset code.*Replaced/ })).toBeVisible();

  await page.getByRole('button', { name: 'Reset all to default' }).click();
  await expect(page.getByText('The message is back to its default wording.')).toBeVisible();
  await expect(page.getByLabel('Subject')).toHaveValue('Reset your :app_name password');
});

test('an SMS-only message shows no email fields', async ({ page }) => {
  await signIn(page);
  await page.goto('/admin/messages?message=send_code%3A%3Averify-phone');

  await expect(page.getByLabel('Text')).toBeVisible();
  await expect(page.getByLabel('Subject')).toHaveCount(0);
});
