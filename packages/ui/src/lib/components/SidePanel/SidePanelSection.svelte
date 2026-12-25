<script lang="ts">
  import Heading from '#lib/components/Heading/Heading.svelte';
  import type { SidePanelSectionProps } from '#lib/types.js';
  import { cleanClass, generateId } from '#lib/utilities/internal.js';

  let { title, controls, children, class: className, ...restProps }: SidePanelSectionProps = $props();

  const headingId = generateId();
</script>

<section aria-labelledby={headingId} class={cleanClass('px-4 py-2', className)} {...restProps}>
  <div class="flex min-h-10 items-center justify-between gap-2">
    <Heading tag="h3" size="tiny" fontWeight="normal" color="muted" id={headingId} class="text-sm md:text-sm">
      {title}
    </Heading>
    {#if controls}
      <div class="flex shrink-0 items-center gap-1">
        {@render controls()}
      </div>
    {/if}
  </div>
  {@render children()}
</section>
