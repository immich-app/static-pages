import { goto } from '$app/navigation';
import { siteMetadata } from '#lib';
import { newSiteMetadataContext, TooltipProvider } from '@immich/ui';
import { describe, expect, test } from 'vitest';
import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import Page from './+page.svelte';

describe('docker compose builder', () => {
  test('goes back to the tools page', async () => {
    render(Page, { context: newSiteMetadataContext(siteMetadata) }, { wrapper: TooltipProvider });

    await page.getByRole('button', { name: 'Back' }).click();

    expect(goto).toHaveBeenCalledWith('/tools');
  });
});
