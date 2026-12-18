<script lang="ts">
  import ActionButton from '#lib/components/ActionButton/ActionButton.svelte';
  import Heading from '#lib/components/Heading/Heading.svelte';
  import Icon from '#lib/components/Icon/Icon.svelte';
  import Text from '#lib/components/Text/Text.svelte';
  import type { EmptyStateProps, HeadingSize, Size } from '#lib/types.js';
  import { cleanClass } from '#lib/utilities/internal.js';
  import { tv } from 'tailwind-variants';

  const {
    title,
    description,
    src,
    image,
    icon,
    action,
    size = 'medium',
    fullWidth = false,
    class: className,
    ...restProps
  }: EmptyStateProps = $props();

  const styles = tv({
    base: 'bg-light-50 dark:bg-light-100 mx-auto flex w-full flex-col items-center rounded-3xl text-center',
    variants: {
      size: {
        tiny: 'max-w-xs gap-2 p-3',
        small: 'max-w-sm gap-2 p-4',
        medium: 'max-w-xl gap-3 p-5',
        large: 'max-w-2xl gap-4 p-6',
        giant: 'max-w-4xl gap-4 p-8',
      },
      fullWidth: {
        true: 'max-w-none',
        false: '',
      },
    },
  });

  const imageStyles = tv({
    base: 'w-full',
    variants: {
      size: {
        tiny: 'max-w-40',
        small: 'max-w-60',
        medium: 'max-w-sm',
        large: 'max-w-md',
        giant: 'max-w-lg',
      },
    },
  });

  const iconSizes: Record<Size, string> = {
    tiny: '2rem',
    small: '2.5rem',
    medium: '3rem',
    large: '4rem',
    giant: '5rem',
  };

  const headingSizes: Record<Size, HeadingSize> = {
    tiny: 'tiny',
    small: 'tiny',
    medium: 'small',
    large: 'medium',
    giant: 'large',
  };
</script>

<div class={cleanClass(styles({ size, fullWidth }), className)} {...restProps}>
  {#if image}
    {@render image()}
  {:else if src}
    <img {src} alt="" draggable="false" class={imageStyles({ size })} />
  {:else if icon}
    <Icon {icon} size={iconSizes[size]} class="text-gray-500 dark:text-gray-400" />
  {/if}

  {#if title}
    <Heading tag="h2" size={headingSizes[size]} fontWeight="semi-bold">{title}</Heading>
  {/if}

  {#if description}
    <Text {size} color="muted">{description}</Text>
  {/if}

  {#if action}
    <ActionButton {action} type="button" {size} variant="filled" color={action.color ?? 'primary'} />
  {/if}
</div>
