<script lang="ts">
  import type { SessionItem } from '#lib/exif/session.svelte.js';
  import { describeTags } from '#lib/exif/trace/tag-usage.js';
  import { Alert, Button, Stack, Text } from '@immich/ui';
  import EngineTrace from './EngineTrace.svelte';
  import ResultCard from './ResultCard.svelte';
  import TagEvidence from './TagEvidence.svelte';
  import { DetailView, FileTimeSource, LookupStatus } from '#lib/exif/enums.js';

  type Props = {
    item: SessionItem;
    view: DetailView;
    onView: (view: DetailView) => void;
  };

  const { item, view, onView }: Props = $props();

  const { input, example, run, lookup } = $derived(item);
  const tags = $derived(run.tags ?? describeTags(input, []));

  const views = [
    { value: DetailView.Steps, label: 'Steps' },
    { value: DetailView.Tags, label: 'Tags' },
  ];
</script>

<Stack gap={6}>
  {#if example}
    <div class="flex flex-col items-start gap-2">
      <Text fontWeight="semi-bold">{example.label}</Text>
      <Text color="muted">{example.description}</Text>
    </div>
  {/if}

  <ResultCard {item} />

  {#if input.detected.fileTimes === FileTimeSource.Assumed}
    <Alert color="warning" size="small">
      No FileModifyDate in the input, so the file times were assumed to be now. Immich uses the real file times.
    </Alert>
  {/if}

  <div role="tablist" aria-label="View" class="flex gap-1 rounded-full bg-light-200 p-1 sm:self-start lg:hidden">
    {#each views as { value, label } (value)}
      <Button
        role="tab"
        aria-selected={view === value}
        size="small"
        shape="round"
        variant={view === value ? 'filled' : 'ghost'}
        color={view === value ? 'primary' : 'secondary'}
        class="flex-1 whitespace-nowrap sm:flex-none"
        onclick={() => onView(value)}
      >
        {label}
      </Button>
    {/each}
  </div>

  <div class="grid grid-cols-1 gap-6 lg:grid-cols-[3fr_2fr] lg:items-start">
    <section
      aria-label="Steps"
      class={['min-w-0 flex-col gap-4', view === DetailView.Steps ? 'flex' : 'hidden lg:flex']}
    >
      <EngineTrace {run} />

      {#if lookup.status === LookupStatus.Unavailable}
        <Alert color="warning" size="small">
          The time zone lookup could not load, so rules that need a zone from GPS coordinates could not decide.
        </Alert>
      {/if}
    </section>

    <section aria-label="Tags" class={['min-w-0 flex-col', view === DetailView.Tags ? 'flex' : 'hidden lg:flex']}>
      <TagEvidence report={tags} />
    </section>
  </div>
</Stack>
