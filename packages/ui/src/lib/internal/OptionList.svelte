<script lang="ts" generics="T extends string">
  import Icon from '#lib/components/Icon/Icon.svelte';
  import LoadingSpinner from '#lib/components/LoadingSpinner/LoadingSpinner.svelte';
  import Text from '#lib/components/Text/Text.svelte';
  import { zIndex } from '#lib/constants.js';
  import { styleVariants } from '#lib/styles.js';
  import type { Shape, Size } from '#lib/types.js';
  import { cleanClass } from '#lib/utilities/internal.js';
  import { mdiArrowDown, mdiArrowUp, mdiCheck } from '@mdi/js';
  import { Select } from 'bits-ui';
  import type { Snippet } from 'svelte';
  import { tv } from 'tailwind-variants';

  type Option = { value: T; label: string; disabled?: boolean };

  type Props = {
    options: Option[];
    size: Size;
    shape: Shape;
    anchor?: HTMLElement | null;
    emptyText?: string;
    loading?: boolean;
    failed?: boolean;
    item?: Snippet<[Option]>;
  };

  const { options, size, shape, anchor, emptyText, loading = false, failed = false, item }: Props = $props();

  const roundedSize = $derived(shape === 'semi-round' ? size : undefined);

  const contentStyles = tv({
    base: cleanClass(
      'text-dark dark:bg-primary-100 bg-light-100 max-h-96 w-[var(--bits-combobox-anchor-width,var(--bits-select-anchor-width))] min-w-[var(--bits-combobox-anchor-width,var(--bits-select-anchor-width))] border py-3 outline-none select-none',
      zIndex.SelectDropdown,
    ),
    variants: {
      shape: {
        rectangle: 'rounded-none',
        'semi-round': '',
        round: 'rounded-2xl',
      },
      roundedSize: styleVariants.inputRoundedSize,
    },
  });

  const itemStyles = tv({
    base: 'hover:bg-light-200 hover:dark:bg-primary-200 data-highlighted:bg-light-200 dark:data-highlighted:bg-primary-200 flex w-full items-center font-medium duration-75 outline-none select-none data-disabled:opacity-50',
    variants: {
      size: {
        tiny: 'h-9 px-4 text-xs',
        small: 'h-10 px-5 text-sm',
        medium: 'h-11 px-5 text-base',
        large: 'h-12 px-5 text-lg',
        giant: 'h-12 px-6 text-xl',
      },
      disabled: {
        true: 'cursor-not-allowed',
        false: 'cursor-pointer',
      },
    },
  });
</script>

<Select.Portal>
  <Select.Content class={contentStyles({ shape, roundedSize })} sideOffset={4} customAnchor={anchor}>
    <Select.ScrollUpButton class="flex w-full items-center justify-center">
      <Icon icon={mdiArrowUp} />
    </Select.ScrollUpButton>
    <Select.Viewport>
      {#each options as option, i (`${i}:${option.value}`)}
        {@const { value, label, disabled = false } = option}
        <Select.Item class={itemStyles({ size, disabled })} {value} {label} {disabled}>
          {#snippet children({ selected })}
            {#if item}
              {@render item(option)}
            {:else}
              <span class="truncate">{label}</span>
            {/if}
            {#if selected}
              <Icon icon={mdiCheck} class="ms-auto shrink-0" />
            {/if}
          {/snippet}
        </Select.Item>
      {:else}
        {#if loading}
          <div class="flex justify-center py-1">
            <LoadingSpinner size="small" />
          </div>
        {:else if emptyText}
          <Text color={failed ? 'danger' : 'muted'} size="small" class="px-5">{emptyText}</Text>
        {/if}
      {/each}
    </Select.Viewport>
    <Select.ScrollDownButton class="flex w-full items-center justify-center">
      <Icon icon={mdiArrowDown} />
    </Select.ScrollDownButton>
  </Select.Content>
</Select.Portal>
