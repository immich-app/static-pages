<script lang="ts">
  import { styleVariants } from '#lib/styles.js';
  import type { Shape } from '#lib/types.js';
  import { cleanClass } from '#lib/utilities/internal.js';
  import type { HTMLAttributes } from 'svelte/elements';
  import { tv } from 'tailwind-variants';

  type Props = {
    width?: number | string;
    height?: number | string;
    shape?: Shape;
    class?: string;
  } & HTMLAttributes<HTMLDivElement>;

  const { width, height, shape = 'semi-round', class: className, ...restProps }: Props = $props();

  const toLength = (value?: number | string) => (typeof value === 'number' ? `${value}px` : value);

  const styles = tv({
    base: 'bg-light-200 animate-pulse motion-reduce:animate-none',
    variants: {
      shape: {
        ...styleVariants.shape,
        'semi-round': 'rounded-md',
      },
    },
  });
</script>

<div
  aria-hidden="true"
  data-testid="skeleton"
  class={cleanClass(styles({ shape }), className)}
  style:width={toLength(width)}
  style:height={toLength(height)}
  {...restProps}
></div>
