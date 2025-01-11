import { test as base, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

// Extend basic test fixture
export const test = base.extend({
  // Add authenticated page fixture
  authenticatedPage: async ({ page }, use) => {
    // Add any authentication setup here if needed
    await use(page);
  },
});

// Helper functions
export async function sendMessage(page: Page, message: string) {
  const input = page.getByRole('textbox');
  await input.fill(message);
  await input.press('Enter');
  await expect(page.getByText(message)).toBeVisible();
}

export async function switchProvider(page: Page, providerName: string) {
  const providerSelect = page.getByRole('combobox', { name: /provider/i });
  await providerSelect.click();
  await page.getByRole('option', { name: new RegExp(providerName, 'i') }).click();
  await expect(providerSelect).toHaveValue(providerName.toLowerCase());
}

export async function uploadFile(page: Page, fileName: string, content: string) {
  await page.setInputFiles('input[type="file"]', {
    name: fileName,
    mimeType: 'text/plain',
    buffer: Buffer.from(content),
  });
  await expect(page.getByText(fileName)).toBeVisible();
}

// Custom assertions
export async function expectAIResponse(page: Page, timeout = 30000) {
  await expect(page.getByTestId('ai-response')).toBeVisible({ timeout });
}

export { expect };