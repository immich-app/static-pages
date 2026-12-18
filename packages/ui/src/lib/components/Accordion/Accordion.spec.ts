import TestAccordion from '#test/components/TestAccordion.svelte';
import { test } from '#test/fixtures.js';
import { page } from 'vitest/browser';
import { describe, expect, vi } from 'vitest';

const boundOpen = (title: string) => page.getByTestId(`state-${title}`);

describe('Accordion', () => {
  test('shows the content of an item that starts open', async ({ app, render }) => {
    await render(TestAccordion, { items: [{ title: 'General', open: true }, { title: 'Advanced' }] });

    await expect.element(app.button('General')).toHaveAttribute('aria-expanded', 'true');
    await expect.element(app.text('General content')).toBeVisible();
    await expect.element(app.button('Advanced')).toHaveAttribute('aria-expanded', 'false');
    await expect.element(app.text('Advanced content')).not.toBeInTheDocument();
  });

  test('describes the trigger with the description', async ({ app, render }) => {
    await render(TestAccordion, { items: [{ title: 'General' }] });

    await expect.element(app.button('General')).toHaveAccessibleDescription('General description');
  });

  test('opens a closed item on click', async ({ app, render }) => {
    const onOpenChange = vi.fn();
    await render(TestAccordion, { items: [{ title: 'General' }], onOpenChange });

    await app.button('General').click();

    await expect.element(app.text('General content')).toBeVisible();
    await expect.element(boundOpen('General')).toHaveTextContent('true');
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith('General', true);
  });

  test('closes an open item on click', async ({ app, render }) => {
    const onOpenChange = vi.fn();
    await render(TestAccordion, { items: [{ title: 'General', open: true }], onOpenChange });

    await app.button('General').click();

    await expect.element(app.button('General')).toHaveAttribute('aria-expanded', 'false');
    await expect.element(boundOpen('General')).toHaveTextContent('false');
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith('General', false);
  });

  test('keeps other items open in a multiple group', async ({ app, render }) => {
    const onOpenChange = vi.fn();
    await render(TestAccordion, {
      type: 'multiple',
      items: [{ title: 'General', open: true }, { title: 'Advanced' }],
      onOpenChange,
    });

    await app.button('Advanced').click();

    await expect.element(boundOpen('General')).toHaveTextContent('true');
    await expect.element(boundOpen('Advanced')).toHaveTextContent('true');
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith('Advanced', true);
  });

  test('closes the open item in a single group', async ({ app, render }) => {
    const onOpenChange = vi.fn();
    await render(TestAccordion, {
      type: 'single',
      items: [{ title: 'General', open: true }, { title: 'Advanced' }],
      onOpenChange,
    });

    await app.button('Advanced').click();

    await expect.element(app.button('General')).toHaveAttribute('aria-expanded', 'false');
    await expect.element(boundOpen('General')).toHaveTextContent('false');
    await expect.element(boundOpen('Advanced')).toHaveTextContent('true');
    expect(onOpenChange).toHaveBeenCalledWith('General', false);
    expect(onOpenChange).toHaveBeenCalledWith('Advanced', true);
  });

  test('ignores clicks on a disabled item', async ({ app, render }) => {
    const onOpenChange = vi.fn();
    await render(TestAccordion, { items: [{ title: 'General', disabled: true }], onOpenChange });

    await app.button('General').click({ force: true });

    await expect.element(boundOpen('General')).toHaveTextContent('false');
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
