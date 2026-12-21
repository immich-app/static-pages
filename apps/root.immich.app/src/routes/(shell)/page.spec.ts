import { siteMetadata } from '#lib';
import { newSiteMetadataContext } from '@immich/ui';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';
import Page from './+page.svelte';

describe('home page', () => {
  test('renders its content on the server', () => {
    const { body } = render(Page, { context: newSiteMetadataContext(siteMetadata) });

    expect(body).toContain('<h1');
    expect(body).toContain('Immich application');
  });

  test('leaves the themed logo to the browser, which knows the theme', () => {
    const { body } = render(Page, { context: newSiteMetadataContext(siteMetadata) });

    expect(body).not.toContain('immich-logo-futo');
  });
});
