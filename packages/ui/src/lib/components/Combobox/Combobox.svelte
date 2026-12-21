<script lang="ts" generics="T extends string">
  import { getFieldContext } from '#lib/common/context.svelte.js';
  import Icon from '#lib/components/Icon/Icon.svelte';
  import Label from '#lib/components/Label/Label.svelte';
  import Text from '#lib/components/Text/Text.svelte';
  import { zIndex } from '#lib/constants.js';
  import { t } from '#lib/services/translation.svelte.js';
  import { inputContainerStyles, inputStyles, styleVariants } from '#lib/styles.js';
  import type { ComboboxOption, ComboboxProps } from '#lib/types.js';
  import { cleanClass } from '#lib/utilities/internal.js';
  import { mdiCheck, mdiChevronDown } from '@mdi/js';
  import { Combobox } from 'bits-ui';
  import { tv } from 'tailwind-variants';

  const matchesLabel = (option: ComboboxOption, query: string) =>
    option.label.toLowerCase().includes(query.toLowerCase());

  let {
    options,
    value = $bindable(),
    onChange,
    placeholder,
    filter = matchesLabel,
    size: initialSize,
    shape = 'semi-round',
    class: className,
    translations,
  }: ComboboxProps<T> = $props();

  const context = getFieldContext();
  const { label, description, required, invalid, disabled, ...labelProps } = $derived(context());
  const size = $derived(initialSize ?? labelProps.size ?? 'small');
  const roundedSize = $derived(shape === 'semi-round' ? size : undefined);

  let open = $state(false);
  let containerRef = $state<HTMLElement | null>(null);
  let query = $state('');
  const filteredOptions = $derived(query ? options.filter((option) => filter(option, query)) : options);
  const selectedLabel = $derived(options.find((option) => option.value === value)?.label ?? '');
  let inputText = $derived(selectedLabel);

  const id = $props.id();
  const inputId = `combobox-${id}`;
  const labelId = `label-${id}`;
  const descriptionId = $derived(description ? `description-${id}` : undefined);

  const getValue = () => value ?? '';

  const handleInput = (text: string) => {
    query = text;
    inputText = text;
  };

  const handleClick = (input: HTMLInputElement) => {
    open = true;
    input.select();
  };

  const setValue = (next: string) => {
    value = next as T;
    onChange?.(next as T);
  };

  const handleOpenChange = (open: boolean) => {
    if (open) {
      return;
    }

    query = '';
    inputText = selectedLabel;
  };

  const contentStyles = tv({
    base: cleanClass(
      'text-dark dark:bg-primary-100 bg-light-100 max-h-96 w-(--bits-combobox-anchor-width) min-w-(--bits-combobox-anchor-width) overflow-y-auto border py-3 outline-none select-none',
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
    base: 'hover:bg-light-200 hover:dark:bg-primary-200 data-highlighted:bg-light-200 dark:data-highlighted:bg-primary-200 flex w-full cursor-pointer items-center font-medium duration-75 outline-none select-none',
    variants: {
      size: {
        tiny: 'h-9 px-4 text-xs',
        small: 'h-10 px-5 text-sm',
        medium: 'h-11 px-5 text-base',
        large: 'h-12 px-5 text-lg',
        giant: 'h-12 px-6 text-xl',
      },
    },
  });
</script>

<div class={cleanClass('flex w-full flex-col gap-1', className)}>
  {#if label}
    <Label id={labelId} for={inputId} {label} requiredIndicator={required === 'indicator'} {...labelProps} {size} />
  {/if}

  {#if description}
    <Text color="muted" size="small" id={descriptionId} class="mb-2">{description}</Text>
  {/if}

  <Combobox.Root
    type="single"
    bind:value={getValue, setValue}
    bind:open
    onOpenChange={handleOpenChange}
    inputValue={inputText}
    allowDeselect={false}
    {disabled}
    items={options}
  >
    <div
      bind:this={containerRef}
      class={inputContainerStyles({ shape, roundedSize, invalid })}
      data-disabled={disabled || undefined}
    >
      <Combobox.Input
        id={inputId}
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : placeholder}
        aria-describedby={descriptionId}
        aria-required={!!required}
        {placeholder}
        onclick={(event) => handleClick(event.currentTarget)}
        oninput={(event) => handleInput(event.currentTarget.value)}
        class={inputStyles({ textSize: size, leadingPadding: 'base', trailingPadding: 'icon', roundedSize })}
      />
      <Combobox.Trigger
        class="flex shrink-0 cursor-pointer items-center px-3 disabled:cursor-not-allowed"
        tabindex={-1}
        aria-label={t('show_options', translations)}
      >
        <Icon icon={mdiChevronDown} aria-hidden />
      </Combobox.Trigger>
    </div>
    <Combobox.Portal>
      <Combobox.Content class={contentStyles({ shape, roundedSize })} sideOffset={4} customAnchor={containerRef}>
        {#each filteredOptions as option (option.value)}
          <Combobox.Item class={itemStyles({ size })} value={option.value} label={option.label}>
            {#snippet children({ selected })}
              <span class="truncate">{option.label}</span>
              {#if selected}
                <Icon icon={mdiCheck} class="ms-auto shrink-0" />
              {/if}
            {/snippet}
          </Combobox.Item>
        {:else}
          <Text color="muted" size="small" class="px-5">{t('search_no_results', translations)}</Text>
        {/each}
      </Combobox.Content>
    </Combobox.Portal>
  </Combobox.Root>
</div>
