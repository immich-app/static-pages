import type { LanguageType } from 'svelte-highlight/languages';

type LanguageLoader = () => Promise<{ default: LanguageType<string> }>;

const languageAliases = new Map([
  ['js', 'javascript'],
  ['ts', 'typescript'],
]);

const languageLoaders = new Map<string, LanguageLoader>([
  ['bash', () => import('svelte-highlight/languages/bash')],
  ['c', () => import('svelte-highlight/languages/c')],
  ['cpp', () => import('svelte-highlight/languages/cpp')],
  ['csharp', () => import('svelte-highlight/languages/csharp')],
  ['css', () => import('svelte-highlight/languages/css')],
  ['dart', () => import('svelte-highlight/languages/dart')],
  ['diff', () => import('svelte-highlight/languages/diff')],
  ['dockerfile', () => import('svelte-highlight/languages/dockerfile')],
  ['go', () => import('svelte-highlight/languages/go')],
  ['http', () => import('svelte-highlight/languages/http')],
  ['ini', () => import('svelte-highlight/languages/ini')],
  ['java', () => import('svelte-highlight/languages/java')],
  ['javascript', () => import('svelte-highlight/languages/javascript')],
  ['json', () => import('svelte-highlight/languages/json')],
  ['kotlin', () => import('svelte-highlight/languages/kotlin')],
  ['markdown', () => import('svelte-highlight/languages/markdown')],
  ['nginx', () => import('svelte-highlight/languages/nginx')],
  ['nix', () => import('svelte-highlight/languages/nix')],
  ['php', () => import('svelte-highlight/languages/php')],
  ['powershell', () => import('svelte-highlight/languages/powershell')],
  ['python', () => import('svelte-highlight/languages/python')],
  ['ruby', () => import('svelte-highlight/languages/ruby')],
  ['rust', () => import('svelte-highlight/languages/rust')],
  ['scss', () => import('svelte-highlight/languages/scss')],
  ['shell', () => import('svelte-highlight/languages/shell')],
  ['sql', () => import('svelte-highlight/languages/sql')],
  ['swift', () => import('svelte-highlight/languages/swift')],
  ['typescript', () => import('svelte-highlight/languages/typescript')],
  ['xml', () => import('svelte-highlight/languages/xml')],
  ['yaml', () => import('svelte-highlight/languages/yaml')],
]);

export const loadLanguage = async (name: string) => {
  const loader = languageLoaders.get(languageAliases.get(name) ?? name);
  if (!loader) {
    return;
  }

  const { default: language } = await loader();

  return language;
};
