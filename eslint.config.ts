import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import svelte from 'eslint-plugin-svelte';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import eslintPluginUnicorn from 'eslint-plugin-unicorn';
import eslintPluginBetterTailwindcss from 'eslint-plugin-better-tailwindcss';
import eslintPluginCompat from 'eslint-plugin-compat';
import eslintPluginTscompat from '@koddsson/eslint-plugin-tscompat';
import { readdirSync, readFileSync } from 'node:fs';
import { RulesConfig } from 'eslint';

const uiBrowsers = readFileSync(`${import.meta.dirname}/packages/ui/.browserslistrc`, 'utf8')
  .split('\n')
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith('#'));

export default defineConfig([
  js.configs.recommended,
  // TODO switch to recommendedTypeChecked
  ...tseslint.configs.recommended,
  ...svelte.configs['flat/recommended'],
  prettier,
  ...svelte.configs['flat/prettier'],
  eslintPluginUnicorn.configs.recommended,
  {
    languageOptions: {
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
  {
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: ['.svelte'],
        project: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    files: ['**/src/**/*.ts', '**/src/**/*.svelte', '**/test/**/*.svelte'],
    ignores: ['**/*spec.ts'],
    rules: {
      'svelte/no-navigation-without-resolve': 'off',
      '@typescript-eslint/require-array-sort-compare': 'error',
    },
  },
  {
    files: ['packages/ui/src/**/*.ts', 'packages/ui/src/**/*.svelte'],
    rules: {
      'unicorn/no-array-reverse': 'off',
      'unicorn/no-array-sort': 'off',
      'unicorn/prefer-promise-with-resolvers': 'off',
    },
  },
  {
    files: ['packages/ui/src/**/*.ts', 'packages/ui/src/**/*.svelte'],
    ignores: ['**/*.spec.ts'],
    plugins: {
      compat: eslintPluginCompat,
      tscompat: eslintPluginTscompat,
    },
    settings: {
      browsers: uiBrowsers,
      polyfills: [],
      lintAllEsApis: true,
    },
    rules: {
      'compat/compat': 'error',
      'tscompat/tscompat': ['error', { browserslist: uiBrowsers }],
    },
  },
  {
    files: ['packages/exif/**/*.ts'],
    rules: {
      'unicorn/prefer-number-coercion': 'off',
      'unicorn/no-array-callback-reference': 'off',
      'unicorn/no-array-method-this-argument': 'off',
    },
  },
  ...readdirSync('apps').map((name) => ({
    files: ['apps/**/*.svelte'],
    extends: [eslintPluginBetterTailwindcss.configs.recommended],
    settings: {
      'better-tailwindcss': {
        entryPoint: 'src/lib/app.css',
        cwd: `apps/${name}`,
      },
    },
    rules: {
      'better-tailwindcss/enforce-consistent-line-wrapping': 'off',
      'better-tailwindcss/no-unknown-classes': 'off',
    } as Partial<RulesConfig>,
  })),
  {
    rules: {
      curly: 2,
      'no-shadow': 'off',
      'unicorn/require-module-specifiers': 'off',
      'unicorn/consistent-function-scoping': 'off',
      'unicorn/prevent-abbreviations': 'off',
      'unicorn/filename-case': 'off',
      'unicorn/no-null': 'off',
      'unicorn/prefer-top-level-await': 'off',
      'unicorn/prefer-event-target': 'off',
      'unicorn/no-thenable': 'off',
      'unicorn/no-nested-ternary': 'off',
      'unicorn/import-style': 'off',
      'unicorn/prefer-structured-clone': 'off',
      'unicorn/no-for-loop': 'off',
      'unicorn/no-process-exit': 'off',
      'unicorn/no-array-reverse': 'off', // toReversed() is not supported in Chrome 109 or Safari 15.4
      'unicorn/no-useless-undefined': 'off',
      'unicorn/prefer-spread': 'off',
      'unicorn/name-replacements': 'off',
      'unicorn/consistent-boolean-name': 'off',
      'unicorn/consistent-class-member-order': 'off',
      'unicorn/no-unreadable-for-of-expression': 'off',
      'unicorn/no-top-level-assignment-in-function': 'off',
      'unicorn/no-break-in-nested-loop': 'off',
      'unicorn/prefer-simple-condition-first': 'off',
      'unicorn/prefer-ternary': 'off',
      'unicorn/prefer-combined-guards': 'off',
      'unicorn/prefer-options-parameter': 'off',
      // prefer the typescript-eslint type-aware version
      'unicorn/require-array-sort-compare': 'off',
      'unicorn/class-reference-in-static-methods': ['error', { preferThis: false, preferSuper: false }],
      'unicorn/prefer-minimal-ternary': 'off',
      'unicorn/no-declarations-before-early-exit': 'off',
      'unicorn/prefer-default-parameters': 'off',
      'prettier/prettier': 0,
      'object-shorthand': ['error', 'always'],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: String.raw`^(src|test)(/.*)?(?<!\.js)$`,
              message: 'Project-internal imports need an explicit .js extension.',
            },
          ],
        },
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
        },
      ],
    },
  },
  {
    ignores: [
      'apps/**/.svelte-kit',
      'apps/**/build',
      'apps/**/backend/dist',
      'apps/**/.wrangler',
      'apps/**/backend/worker-configuration.d.ts',
      'packages/**/build/',
      'packages/**/.svelte-kit/',
      'packages/**/dist/',
      '**/svelte.config.js',
      '**/postcss.config.js',
      'common/',
      'deployment/',
    ],
  },
]);
