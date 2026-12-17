import type { Locator, Page } from '@playwright/test';

export const createApp = (page: Page) => {
  const settle = () =>
    page.evaluate(async () => {
      const images = [...document.images];
      for (const image of images) {
        image.loading = 'eager';
      }
      await document.fonts.ready;
      await Promise.allSettled(images.map((image) => image.decode()));
    });

  const example = (title: string) => {
    const card = page.getByRole('region', { name: title, exact: true });
    const byRole = (role: Parameters<Locator['getByRole']>[0]) => (name: string) =>
      card.getByRole(role, { name, exact: true }).first();

    return {
      card,
      button: byRole('button'),
      checkbox: byRole('checkbox'),
      combobox: byRole('combobox'),
      spinbutton: byRole('spinbutton'),
      switch: byRole('switch'),
      textbox: byRole('textbox'),
      unnamedSwitch: card.getByRole('switch').first(),
    };
  };

  const dialog = page.getByRole('dialog');

  return {
    document: page.locator('html'),
    heading: (name: string) => page.getByRole('heading', { name, exact: true }),
    themeSwitch: page.getByRole('switch', { name: 'Toggle dark theme', exact: true }),
    exampleCards: page.getByRole('region').filter({ has: page.getByRole('heading', { level: 2 }) }),
    example,
    animatedProgress: example('Example').card.getByRole('progressbar'),
    dialog,
    menu: page.getByRole('menu'),
    listbox: page.getByRole('listbox'),
    tooltip: page.getByText('This is a tooltip', { exact: true }),
    toast: page.getByText('Saved your profile successfully', { exact: true }).last(),
    search: dialog.getByRole('textbox'),
    visit: async (path: string) => {
      await page.goto(path, { waitUntil: 'networkidle' });
      await settle();
    },
    settle,
    scrollEnd: () =>
      page.evaluate(
        () => new Promise((resolve) => document.addEventListener('scrollend', resolve, { once: true, capture: true })),
      ),
    tabInto: async (target: Locator) => {
      await target.focus();
      await page.keyboard.press('Shift+Tab');
      await page.keyboard.press('Tab');
    },
    storage: {
      seed: (key: string, value: string) =>
        page.addInitScript(([key, value]) => localStorage.setItem(key, value), [key, value] as const),
      block: () =>
        page.addInitScript(() =>
          Object.defineProperty(globalThis, 'localStorage', {
            get: () => {
              throw new DOMException('Access is denied for this document.', 'SecurityError');
            },
          }),
        ),
    },
  };
};

export type App = ReturnType<typeof createApp>;
