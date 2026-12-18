import { session } from '#lib/exif/session.svelte.js';
import { Routes } from '#lib/route.js';
import { redirect } from '@sveltejs/kit';
import type { PageLoad } from './$types';

export const prerender = false;

export const load: PageLoad = async ({ params }) => {
  await session.restore();
  if (!session.getById(params.id)) {
    redirect(307, Routes.datetimeAnalyzer());
  }

  return { id: params.id };
};
