import TestPortal from '#test/components/TestPortal.svelte';
import { test } from '#test/fixtures.js';
import { page } from 'vitest/browser';
import { describe, expect } from 'vitest';

const contentParent = () => page.getByText('Portal content', { exact: true }).element().parentElement;

describe('Portal', () => {
  test('renders its children into the body', async ({ app, render }) => {
    await render(TestPortal, {});

    await expect.element(app.text('Portal content')).toBeInTheDocument();
    expect(contentParent()).toBe(document.body);
  });

  test('renders its children into the target selector', async ({ app, render }) => {
    await render(TestPortal, { to: '#portal-target' });

    await expect.element(app.text('Portal content')).toBeInTheDocument();
    expect(contentParent()).toBe(page.getByTestId('target').element());
  });

  test('renders its children inline when disabled', async ({ app, render }) => {
    await render(TestPortal, { disabled: true });

    await expect.element(app.text('Portal content')).toBeInTheDocument();
    expect(contentParent()).toBe(page.getByTestId('host').element());
  });
});
