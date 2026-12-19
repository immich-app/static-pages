<script lang="ts">
  import { confidenceTexts } from '#lib/exif/trace/texts.js';
  import { Confidence } from '@immich/exif';
  import { Badge, type Color } from '@immich/ui';

  type Props = {
    subject: 'date' | 'zone';
    level: Confidence;
    score: number;
  };

  const { subject, level, score }: Props = $props();

  const colors: Record<Confidence, Color> = {
    [Confidence.High]: 'success',
    [Confidence.Medium]: 'warning',
    [Confidence.Low]: 'danger',
    [Confidence.None]: 'secondary',
  };

  const texts = $derived(confidenceTexts[level]);
</script>

<Badge size="small" color={colors[level]} title={texts[subject]}>
  {texts.label} confidence · {score}/100
</Badge>
