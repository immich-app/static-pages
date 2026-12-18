import dts from 'vite-plugin-dts';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  build: {
    minify: false,
    lib: {
      entry: ['src/index.ts'],
      name: '@immich/exif',
      formats: ['es'],
    },
    rolldownOptions: {
      external: [/^luxon/, /^zod/],
      output: {
        dir: 'dist',
      },
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['test/**/*.spec.ts'],
        },
      },
    ],
    env: {
      TZ: 'UTC',
    },
  },
  plugins: [dts({ entryRoot: 'src', tsconfigPath: './tsconfig.json', exclude: ['test'] })],
});
