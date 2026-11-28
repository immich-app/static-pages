import { session } from '#lib/exif/session.svelte.js';
import type { LayoutLoad } from './$types';

export const ssr = false;

export const load: LayoutLoad = () => session.restore();
