import type { TimelineItem } from '#lib';
import { mdiCheck } from '@mdi/js';
import { render } from 'svelte/server';
import { describe, expect, test } from 'vitest';
import Timeline from './Timeline.svelte';

const newItem = (overrides: Partial<TimelineItem> = {}): TimelineItem => ({
  icon: mdiCheck,
  title: 'Shipped feature',
  link: { href: 'https://github.com/immich-app/immich/releases/tag/v3.3.0', text: 'v3.3.0' },
  getDateLabel: () => 'Jan 1, 2026',
  ...overrides,
});

describe(Timeline.name, () => {
  test('renders the status as a named image, not an unnamed checkbox', () => {
    const { body } = render(Timeline, { props: { items: [newItem(), newItem({ done: false })] } });

    expect(body).not.toContain('role="checkbox"');
    expect(body).toContain('aria-label="Done"');
    expect(body).toContain('aria-label="Planned"');
  });

  test('renders the link text without brackets', () => {
    const { body } = render(Timeline, { props: { items: [newItem()] } });

    expect(body).toContain('v3.3.0');
    expect(body).not.toContain('[v3.3.0]');
  });
});
