import { test } from '#test/fixtures.js';
import SiteMetadataLayout from '#test/components/SiteMetadataLayout.svelte';
import { describe, expect } from 'vitest';

const site = { title: 'Immich', description: 'Photo and video management' };
const getDescription = () => document.head.querySelector('meta[name="description"]')?.getAttribute('content');

describe('SiteMetadata', () => {
  test('uses the site from the layout when a page has none', async ({ render }) => {
    await render(SiteMetadataLayout, { site });

    expect(document.title).toBe('Immich');
    expect(getDescription()).toBe('Photo and video management');
  });

  test('overrides the site title and description with the page', async ({ render }) => {
    await render(SiteMetadataLayout, { site, page: { title: 'Download', description: 'Get the app' } });

    expect(document.title).toBe('Download | Immich');
    expect(getDescription()).toBe('Get the app');
  });

  test('uses the site of the closest layout', async ({ render }) => {
    const blog = { title: 'Immich Blog', description: 'Latest updates' };
    await render(SiteMetadataLayout, { site, nested: blog, page: { title: 'v2.0', description: 'Release notes' } });

    expect(document.title).toBe('v2.0 | Immich Blog');
  });
});
