<script lang="ts">
  import { confidenceTexts } from '#lib/exif/trace/texts.js';
  import { Confidence } from '@immich/exif';

  type Props = {
    subject: 'date' | 'zone' | 'both';
    level: Confidence;
  };

  const { subject, level }: Props = $props();

  const colors: Record<Confidence, string> = {
    [Confidence.High]: 'bg-success',
    [Confidence.Medium]: 'bg-warning',
    [Confidence.Low]: 'bg-danger',
    [Confidence.None]: 'bg-gray-400 dark:bg-gray-500',
  };
  const subjectLabels = { date: 'Date', zone: 'Zone' };

  const texts = $derived(confidenceTexts[level]);
</script>

{#if subject === 'both'}
  <span class="inline-flex items-center gap-1" title="{texts.date} {texts.zone}">
    <span data-confidence-dot class="size-2 shrink-0 rounded-full {colors[level]}" aria-hidden="true"></span>
    <span aria-hidden="true">{texts.label} confidence</span>
    <span class="sr-only">Date and time zone confidence: {texts.label}</span>
  </span>
{:else}
  <span class="inline-flex items-center gap-1" title={texts[subject]}>
    <span data-confidence-dot class="size-2 shrink-0 rounded-full {colors[level]}" aria-hidden="true"></span>
    <span>{subjectLabels[subject]}: {texts.label}</span>
  </span>
{/if}
