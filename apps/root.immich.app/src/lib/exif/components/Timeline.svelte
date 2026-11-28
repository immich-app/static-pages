<script lang="ts">
  import { buildTimeline, type TimelineEvent } from '#lib/exif/trace/timeline.js';
  import { RuleOutcome } from '@immich/exif';
  import { Badge, Code, Icon, Text } from '@immich/ui';
  import { mdiCheckCircle, mdiCloseCircle, mdiMinusCircleOutline } from '@mdi/js';

  type Props = {
    events: TimelineEvent[];
    showSkipped: boolean;
  };

  const { events, showSkipped }: Props = $props();

  const timeline = $derived(buildTimeline(events, { showSkipped }));

  const outcomeIcons: Record<string, { icon: string; label: string; class: string }> = {
    [RuleOutcome.Selected]: { icon: mdiCheckCircle, label: 'Selected', class: 'text-success' },
    [RuleOutcome.Rejected]: { icon: mdiCloseCircle, label: 'Rejected', class: 'text-danger' },
  };
  const skippedIcon = { icon: mdiMinusCircleOutline, label: 'Skipped', class: 'text-gray-400 dark:text-gray-500' };
</script>

{#snippet outcomeIcon(outcome: string, size: string)}
  {@const { icon, label, class: className } = outcomeIcons[outcome] ?? skippedIcon}
  <Icon {icon} {size} title={label} class="shrink-0 {className}" />
{/snippet}

{#snippet eventDetails(event: TimelineEvent)}
  <div class="flex min-w-0 flex-col items-start gap-1">
    <div class="flex max-w-full flex-wrap items-center gap-x-2 gap-y-1">
      <Code size="small" class="wrap-anywhere">{event.examined}</Code>
      {#if event.sidecar}
        <Badge size="tiny" color="secondary">sidecar</Badge>
      {/if}
    </div>
    {#if event.result}
      <Code size="small" class="max-w-full wrap-anywhere">→ {event.result}</Code>
    {/if}
    {#if event.reason}
      <Text size="small" color="muted">{event.reason}</Text>
    {/if}
  </div>
{/snippet}

<div class="flex flex-col gap-3">
  <ol class="flex flex-col">
    {#each timeline.steps as step, index (index)}
      <li class="flex gap-3">
        <div class="flex flex-col items-center">
          {@render outcomeIcon(step.outcome, '1.5rem')}
          {#if index < timeline.steps.length - 1}
            <div class="my-1 w-0.5 grow rounded-full bg-gray-200 dark:bg-gray-700"></div>
          {/if}
        </div>
        <div class="flex min-w-0 grow flex-col gap-2 pb-5">
          <div class="flex flex-wrap items-baseline gap-x-2">
            <Text fontWeight="semi-bold">{step.title ?? step.rule}</Text>
            {#if step.title}
              <Text size="tiny" color="muted" class="font-mono">{step.rule}</Text>
            {/if}
          </div>
          {#if step.events.length === 1}
            {@render eventDetails(step.events[0])}
          {:else}
            <ul class="flex flex-col gap-2">
              {#each step.events as event, eventIndex (eventIndex)}
                <li class="flex gap-2">
                  <span class="pt-0.5">{@render outcomeIcon(event.outcome, '1rem')}</span>
                  {@render eventDetails(event)}
                </li>
              {/each}
            </ul>
          {/if}
        </div>
      </li>
    {/each}
  </ol>
</div>
