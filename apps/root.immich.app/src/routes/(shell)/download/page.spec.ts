import { siteMetadata } from '#lib';
import { newSiteMetadataContext } from '@immich/ui';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';
import Page from './+page.svelte';

describe('download page', () => {
  test('renders both theme variants of the QR code on the server', () => {
    const { body } = render(Page, { context: newSiteMetadataContext(siteMetadata) });

    expect(body).toContain('app-qr-code-light');
    expect(body).toContain('app-qr-code-dark');
  });
});
