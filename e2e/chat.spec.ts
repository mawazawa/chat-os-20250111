import { test, expect } from '@playwright/test';

test.describe('Chat Functionality', () => {
  test('should load chat interface', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('textbox')).toBeVisible();
  });

  test('should send a message and receive a response', async ({ page }) => {
    await page.goto('/');

    // Type and send a message
    const input = page.getByRole('textbox');
    await input.fill('Hello, how are you?');
    await input.press('Enter');

    // Verify message appears in chat
    await expect(page.getByText('Hello, how are you?')).toBeVisible();

    // Wait for AI response
    await expect(page.getByTestId('ai-response')).toBeVisible({ timeout: 30000 });
  });

  test('should switch between AI providers', async ({ page }) => {
    await page.goto('/');

    // Open provider dropdown
    const providerSelect = page.getByRole('combobox', { name: /provider/i });
    await providerSelect.click();

    // Select a different provider
    await page.getByRole('option', { name: /anthropic/i }).click();

    // Verify provider changed
    await expect(providerSelect).toHaveValue('anthropic');
  });

  test('should handle file uploads', async ({ page }) => {
    await page.goto('/');

    // Create a test file
    await page.setInputFiles('input[type="file"]', {
      name: 'test.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('Hello, this is a test file'),
    });

    // Verify file upload success
    await expect(page.getByText('test.txt')).toBeVisible();
  });

  test('should maintain chat history', async ({ page }) => {
    await page.goto('/');

    // Send multiple messages
    const messages = ['First message', 'Second message'];
    const input = page.getByRole('textbox');

    for (const message of messages) {
      await input.fill(message);
      await input.press('Enter');
      await expect(page.getByText(message)).toBeVisible();
    }

    // Refresh page
    await page.reload();

    // Verify messages persist
    for (const message of messages) {
      await expect(page.getByText(message)).toBeVisible();
    }
  });
});