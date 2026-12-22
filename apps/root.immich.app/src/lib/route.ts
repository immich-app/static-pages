import type { BlogType } from '#lib';
import type { DetailView } from '#lib/exif/enums.js';
import { asQueryString } from '@immich/ui';

export const Routes = {
  blog: (options?: { type?: BlogType }) => `/blog` + asQueryString(options),
  tools: () => '/tools',
  datetimeAnalyzer: () => '/tools/datetime-analyzer',
  datetimeAnalyzerInput: (id: string, options?: { view?: DetailView }) =>
    `/tools/datetime-analyzer/inputs/${id}` + asQueryString(options),
  dockerComposeBuilder: () => '/docker-compose-builder',
};
