import { expect, test } from '@playwright/test';

test('student1 logs in, reserves seats and sees the reservation in the list', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login\?callbackUrl=%2Fdashboard/);

  await page.getByLabel('Username').fill('student1');
  await page.getByLabel('Password').fill('pass1234');
  await page.getByRole('main').getByRole('button', { name: 'Log in' }).click();
  await expect(page).toHaveURL('/dashboard');

  await page.getByLabel('Event').selectOption('evt-06');
  await page.getByLabel('Seats', { exact: true }).fill('2');
  await page.getByRole('button', { name: 'Reserve seats' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Reserved' })).toBeVisible();

  // Reload, so the list comes from the API and not from the optimistic cache.
  await page.reload();
  const item = page.getByRole('list', { name: 'Your reservations' }).getByRole('listitem');
  await expect(item).toHaveCount(1);
  await expect(item).toContainText('Web Security Workshop');
  await expect(item).toContainText('2 seats');
});
