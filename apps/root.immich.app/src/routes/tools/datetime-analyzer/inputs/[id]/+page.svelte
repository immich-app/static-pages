<script lang="ts">
  import ResultDetail from '#lib/exif/components/ResultDetail.svelte';
  import { Constants } from '#lib/exif/constants.js';
  import { DetailView } from '#lib/exif/enums.js';
  import { session } from '#lib/exif/session.svelte.js';
  import { Routes } from '#lib/route.js';
  import { replaceState } from '$app/navigation';
  import { z } from 'zod';
  import type { PageProps } from './$types';

  const { data }: PageProps = $props();

  const item = $derived(session.getById(data.id));

  let view = $state(z.enum(DetailView).catch(DetailView.Steps).parse(new URLSearchParams(location.search).get('view')));

  const handleView = (next: DetailView) => {
    view = next;
    replaceState(Routes.datetimeAnalyzerInput(data.id, { view: view === DetailView.Steps ? undefined : view }), {});
  };
</script>

<svelte:head>
  <title>{item?.input.fileName ?? 'File'} - {Constants.Tool.Name}</title>
</svelte:head>

{#if item}
  <ResultDetail {item} {view} onView={handleView} />
{/if}
