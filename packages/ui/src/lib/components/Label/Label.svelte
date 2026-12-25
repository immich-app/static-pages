<script lang="ts">
  import Badge from '#lib/components/Badge/Badge.svelte';
  import { t } from '#lib/services/translation.svelte.js';
  import { styleVariants } from '#lib/styles.js';
  import type { LabelProps } from '#lib/types.js';
  import { cleanClass } from '#lib/utilities/internal.js';
  import { tv } from 'tailwind-variants';

  const {
    label,
    size,
    color,
    class: className,
    children,
    requiredIndicator,
    dirty,
    translations,
    ...restProps
  }: LabelProps = $props();

  const styles = tv({
    base: 'font-medium',
    variants: {
      size: styleVariants.textSize,
      color: styleVariants.textColor,
    },
  });
</script>

<div class="inline-flex flex-wrap items-center gap-x-1">
  <label class={cleanClass(styles({ size, color }), className)} {...restProps}>
    {#if label}{label}{/if}
    {@render children?.()}
  </label>

  {#if requiredIndicator}
    <span aria-hidden="true" class="text-danger">*</span>
  {/if}

  {#if dirty}
    <Badge size="tiny" color="warning" shape="round" class="ms-1">{t('unsaved_change', translations)}</Badge>
  {/if}
</div>
