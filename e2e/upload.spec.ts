import { test, expect } from '@playwright/test';

test('renders app with authentication', async ({ page }) => {
  await page.goto('/');
  // The app starts with authentication, so we should see sign in form
  await expect(page.getByText('Script Pet')).toBeVisible({ timeout: 10000 });
  // Should see authentication form since no user is logged in
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
  await expect(page.getByText('Welcome back! Sign in to your account')).toBeVisible();
});


