import { goto } from '$app/navigation';
import { TooltipProvider } from '@immich/ui';
import { describe, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import Page from './+page.svelte';

describe('docker compose builder', () => {
  test('goes back to the tools page', async () => {
    render(Page, {}, { wrapper: TooltipProvider });

    await page.getByRole('button', { name: 'Back' }).click();

    expect(goto).toHaveBeenCalledWith('/tools');
  });
});
