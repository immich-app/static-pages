import { describe, expect, test, vi } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import CommandButton from './CommandButton.svelte';

const command =
  'exiftool -json -ee -api struct=1 -api geolocation -api keepUTCTime -use MWG -ignoreMinorErrors "-GPSLatitude#" "-GPSLongitude#" "-GPSPosition#" "-GeolocationPosition#" "-Duration#" -all YOUR_FILE > exif.json';

describe(CommandButton.name, () => {
  test('opens the command modal', async () => {
    render(CommandButton);

    await page.getByRole('button', { name: 'How to get the JSON' }).click();

    await expect.element(page.getByRole('dialog').getByText(command, { exact: true })).toBeVisible();
  });

  test('copies the command', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();
    render(CommandButton);
    await page.getByRole('button', { name: 'How to get the JSON' }).click();

    await page.getByRole('dialog').getByRole('button', { name: 'Copy' }).first().click();

    expect(writeText).toHaveBeenCalledWith(command);
  });

  test('closes from a full width close button', async () => {
    render(CommandButton);
    await page.getByRole('button', { name: 'How to get the JSON' }).click();
    const dialog = page.getByRole('dialog');
    const close = dialog.getByRole('button', { name: 'Close', exact: true }).last();

    expect(close.element().getBoundingClientRect().width).toBeGreaterThan(
      dialog.element().getBoundingClientRect().width * 0.8,
    );
    await close.click();

    await expect.element(dialog).not.toBeInTheDocument();
  });
});
