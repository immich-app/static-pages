import { screenshot } from '@futo-org/squint/playwright';
import type { Locator } from '@playwright/test';
import type { App } from '../medium/app.js';
import { expect, test } from '../medium/fixtures.js';

type State = {
  name: string;
  path: string;
  act: (app: App) => Promise<unknown>;
  shows: (app: App) => Locator;
};

const states: State[] = [
  {
    name: 'modal',
    path: '/components/modal',
    act: (app) => app.example('Basic').button('Open').click(),
    shows: (app) => app.dialog,
  },
  {
    name: 'basic-modal',
    path: '/components/basic-modal',
    act: (app) => app.example('Basic').button('Open').click(),
    shows: (app) => app.dialog,
  },
  {
    name: 'confirm-modal',
    path: '/components/confirm-modal',
    act: (app) => app.example('Basic').button('Open ConfirmModal').click(),
    shows: (app) => app.dialog,
  },
  {
    name: 'form-modal',
    path: '/components/form-modal',
    act: (app) => app.example('Basic').button('Open').click(),
    shows: (app) => app.dialog,
  },
  {
    name: 'context-menu',
    path: '/components/context-menu',
    act: (app) => app.example('Basic').button('Open menu').click(),
    shows: (app) => app.menu,
  },
  {
    name: 'select',
    path: '/components/select',
    act: (app) => app.example('Basic').combobox('Framework').click(),
    shows: (app) => app.listbox,
  },
  {
    name: 'multi-select',
    path: '/components/multi-select',
    act: (app) => app.example('Basic').combobox('Framework').click(),
    shows: (app) => app.listbox,
  },
  {
    name: 'date-picker',
    path: '/components/date-picker',
    act: (app) => app.example('Basic').button('Open calendar').click(),
    shows: (app) => app.dialog,
  },
  {
    name: 'time-input-focused',
    path: '/components/time-input',
    act: (app) => app.tabInto(app.example('Basic').spinbutton('hour, Time')),
    shows: (app) => app.example('Basic').spinbutton('hour, Time'),
  },
  {
    name: 'tooltip',
    path: '/components/tooltip',
    act: (app) => app.example('Basic').button('Hover me').hover(),
    shows: (app) => app.tooltip,
  },
  {
    name: 'toast',
    path: '/components/toast',
    act: async (app) => {
      await app.example('Manager').spinbutton('Timeout').fill('0');
      await app.example('Manager').button('Open toast').click();
    },
    shows: (app) => app.toast,
  },
  {
    name: 'command-palette',
    path: '/components/command-palette',
    act: (app) => app.example('Basic').button('Open').click(),
    shows: (app) => app.search,
  },
  {
    name: 'command-palette-search',
    path: '/components/command-palette',
    act: async (app) => {
      await app.example('Basic').button('Open').click();
      await app.search.fill('settings');
    },
    shows: (app) => app.search,
  },
  {
    name: 'announcement-banner',
    path: '/components/announcement-banner',
    act: (app) => app.example('Basic').card.scrollIntoViewIfNeeded(),
    shows: (app) => app.example('Basic').card,
  },
  {
    name: 'input-invalid',
    path: '/components/input',
    act: (app) => app.example('States').textbox('Invalid as attribute').scrollIntoViewIfNeeded(),
    shows: (app) => app.example('States').textbox('Invalid as attribute'),
  },
  {
    name: 'input-focused',
    path: '/components/input',
    act: (app) => app.tabInto(app.example('States').textbox('Label')),
    shows: (app) => app.example('States').textbox('Label'),
  },
  {
    name: 'password-input-focused',
    path: '/components/password-input',
    act: (app) => app.tabInto(app.example('States').textbox('Password')),
    shows: (app) => app.example('States').textbox('Password'),
  },
  {
    name: 'pin-input-focused',
    path: '/components/pin-input',
    act: (app) => app.tabInto(app.example('States').textbox('Shorter PIN')),
    shows: (app) => app.example('States').textbox('Shorter PIN'),
  },
  {
    name: 'switch-toggled',
    path: '/components/switch',
    act: (app) => app.example('Basic').unnamedSwitch.click(),
    shows: (app) => app.example('Basic').unnamedSwitch,
  },
  {
    name: 'checkbox-toggled',
    path: '/components/checkbox',
    act: (app) => app.example('Basic').checkbox('Invalid').click(),
    shows: (app) => app.example('Basic').checkbox('Invalid'),
  },
  {
    name: 'theme-switcher-toggled',
    path: '/components/theme-switcher',
    act: (app) => app.example('Basic').switch('Toggle dark theme').click(),
    shows: (app) => app.example('Basic').switch('Toggle dark theme'),
  },
  {
    name: 'image-carousel-next',
    path: '/components/image-carousel',
    act: (app) => Promise.all([app.scrollEnd(), app.example('Basic').button('Next').click()]),
    shows: (app) => app.example('Basic').button('Previous'),
  },
];

for (const { name, path, act, shows } of states) {
  test(name, async ({ app, page }, testInfo) => {
    await app.visit(path);
    await act(app);
    await expect(shows(app)).toBeVisible();
    await app.settle();
    await screenshot(page, testInfo, `states/${name}`, { fullPage: false });
  });
}
