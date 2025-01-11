import { test, expect } from '@playwright/test';

test.describe('Chat Interface Visual Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the chat page before each test
    await page.goto('/chat');
    // Wait for any animations to complete
    await page.waitForTimeout(1000);
  });

  test('chat window appears correctly', async ({ page }) => {
    // Verify the entire chat interface
    await expect(page).toHaveScreenshot('chat-window.png', {
      fullPage: true,
      mask: [page.locator('time')], // Mask dynamic time elements
    });
  });

  test('provider dropdown appears correctly', async ({ page }) => {
    // Click the provider dropdown to open it
    await page.getByRole('combobox').click();
    await page.waitForTimeout(500); // Wait for animation

    // Verify the dropdown appearance
    await expect(page).toHaveScreenshot('provider-dropdown.png', {
      fullPage: false,
      mask: [page.locator('time')],
    });
  });

  test('chat input area appears correctly', async ({ page }) => {
    // Wait for the form to be visible
    const form = page.locator('form');
    await form.waitFor({ state: 'visible' });

    // Wait for the input to be visible and interactable
    const input = page.getByPlaceholder('Type your message...');
    await input.waitFor({ state: 'visible' });
    await input.click();
    await page.waitForTimeout(500); // Wait for any focus effects

    // Take a screenshot of the form area
    await expect(form).toHaveScreenshot('chat-input.png', {
      animations: 'disabled',
      timeout: 10000,
    });
  });

  test('responsive layout at different viewport sizes', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(500);
    await expect(page).toHaveScreenshot('chat-mobile.png');

    // Test tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(500);
    await expect(page).toHaveScreenshot('chat-tablet.png');

    // Test desktop viewport
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(500);
    await expect(page).toHaveScreenshot('chat-desktop.png');
  });
});