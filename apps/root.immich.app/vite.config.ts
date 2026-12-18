import { svelteMarkdownPreprocess } from '@immich/svelte-markdown-preprocess';
import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { playwright } from '@vitest/browser-playwright';
import dotenv from 'dotenv';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import {
  getHrefFromPath,
  svelteMarkdownVite,
  type ClientDoc,
  type ServerDoc,
} from '@immich/svelte-markdown-preprocess';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import { z } from 'zod';
import { BlogType, type SerializedPost } from './src/lib/types.ts';

const PostSchema = z.object({
  id: z.uuid(),
  type: z.enum(BlogType),
  title: z.string().nonempty(),
  description: z.string().nonempty(),
  featured: z.boolean().optional(),
  authors: z.array(z.string().nonempty()).nonempty(),
  coverUrl: z.url().optional(),
  coverSrcset: z.string().optional(),
  coverWidth: z.number().optional(),
  coverHeight: z.number().optional(),
  coverAlt: z.string().optional(),
  coverAttribution: z.string().optional(),
  publishedAt: z.date(),
  modifiedAt: z.date().optional(),
});

const POST_PATH = /(?:^|\/)blog\/\((?<group>[^)]+)\)\/[^/]+\/\+page\.[^.]+$/;

const seen = new Map<string, string>();

export const onDoc = ({ path, attributes, headers }: ServerDoc): SerializedPost | ClientDoc => {
  const group = POST_PATH.exec(path)?.groups?.group;
  if (!group) {
    return { path, attributes, headers };
  }

  const parsed = PostSchema.safeParse({ ...attributes, type: group.replace(/s$/, '') });
  if (!parsed.success) {
    throw new Error(`${path} has invalid front matter:\n${z.prettifyError(parsed.error)}`);
  }

  const post = parsed.data;

  const duplicate = seen.get(post.id);
  if (duplicate && duplicate !== path) {
    throw new Error(
      `Detected a duplicate blog ID! ${post.id} is used in ${path} and ${duplicate}. Hint: use pnpm uuid to generate a new uuid-v7`,
    );
  }

  seen.set(post.id, path);

  return {
    path,
    attributes,
    headers,
    url: getHrefFromPath(path),
    ...post,
    publishedAt: post.publishedAt.toISOString(),
    modifiedAt: post.modifiedAt?.toISOString(),
  };
};

dotenv.config({ path: '../../.env' });

const readEngineVersion = (folder: string) => {
  const version = JSON.parse(readFileSync(resolve(folder, 'package.json'), 'utf8')).version as string;
  const shaPath = resolve(folder, 'SOURCE_SHA');
  return existsSync(shaPath) ? `${version}+${readFileSync(shaPath, 'utf8').trim().slice(0, 10)}` : version;
};

const staticFiles = new Set(['/favicon.ico', '/img/social-preview.png']);

export default defineConfig({
  plugins: [
    tailwindcss(),
    sveltekit({
      extensions: ['.svelte', '.md'],
      preprocess: [
        svelteMarkdownPreprocess({
          layouts: {
            default: '#lib/components/BlogPage.svelte',
            PrivacyPolicyPage: '#lib/components/PrivacyPolicyPage.svelte',
          },
        }),
        vitePreprocess(),
      ],
      adapter: adapter({ fallback: '200.html' }),
      alias: {
        $common: '../../common',
        '$common/*': '../../common/*',
        // TODO remove after $common is gone...
        '@immich/ui': resolve('../../packages/ui/dist'),
        '@mdi/js': resolve('./node_modules/@mdi/js'),
      },
      prerender: {
        handleHttpError: ({ path, message }) => {
          if (staticFiles.has(path)) {
            return;
          }

          // otherwise fail the build
          throw new Error(message);
        },
      },
    }),
    svelteMarkdownVite({ onDoc }),
  ],
  server: { fs: { allow: ['../../common'] } },
  define: {
    __EXIF_ENGINE_VERSION__: JSON.stringify(readEngineVersion('../../packages/exif')),
  },
  optimizeDeps: {
    exclude: ['@immich/ui', '@immich/svelte-markdown-preprocess'],
    include: [
      '@immich/ui > @internationalized/date',
      '@immich/ui > bits-ui',
      '@immich/ui > fuse.js',
      '@immich/ui > runed',
      '@immich/ui > tailwind-merge',
      'svelte-highlight',
      'svelte-highlight/languages/*',
    ],
  },
  test: {
    expect: { requireAssertions: true },
    env: { TZ: 'UTC' },
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'node',
          include: ['src/**/*.{test,spec}.{js,ts}'],
          exclude: ['src/**/*.svelte.{test,spec}.{js,ts}'],
        },
      },
      {
        extends: true,
        test: {
          name: 'component',
          include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
          setupFiles: ['./test/setup.ts'],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({ contextOptions: { timezoneId: 'UTC', locale: 'en-US' } }),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
});
