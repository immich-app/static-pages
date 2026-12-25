<script lang="ts" generics="T extends string">
  import { getFieldContext, getFieldHelperTextId } from '#lib/common/context.svelte.js';
  import Icon from '#lib/components/Icon/Icon.svelte';
  import Label from '#lib/components/Label/Label.svelte';
  import FieldDescription from '#lib/internal/FieldDescription.svelte';
  import OptionList from '#lib/internal/OptionList.svelte';
  import { t } from '#lib/services/translation.svelte.js';
  import { inputContainerStyles, inputStyles } from '#lib/styles.js';
  import type { ComboboxCommonProps, ComboboxOption } from '#lib/types.js';
  import { cleanClass, joinIds } from '#lib/utilities/internal.js';
  import { mdiChevronDown } from '@mdi/js';
  import { Combobox } from 'bits-ui';
  import type { Snippet } from 'svelte';

  type Props = ComboboxCommonProps & {
    options: ComboboxOption<T>[];
    value?: T;
    selectedLabel: string;
    onChange?: (value: T) => void;
    onSearch: (query: string) => void;
    onOpenChange?: (open: boolean) => void;
    status?: 'loading' | 'error';
    item?: Snippet<[ComboboxOption<T>]>;
  };

  let {
    options,
    value = $bindable(),
    selectedLabel,
    onChange,
    onSearch,
    onOpenChange,
    status,
    item,
    placeholder,
    size: initialSize,
    shape = 'semi-round',
    class: className,
    translations,
  }: Props = $props();

  const context = getFieldContext();
  const helperTextId = getFieldHelperTextId();
  const { label, description, required, invalid, disabled, ...labelProps } = $derived(context());
  const size = $derived(initialSize ?? labelProps.size ?? 'small');
  const roundedSize = $derived(shape === 'semi-round' ? size : undefined);

  let open = $state(false);
  let containerRef = $state<HTMLElement | null>(null);
  let inputText = $derived(selectedLabel);

  const id = $props.id();
  const inputId = `combobox-${id}`;
  const labelId = `label-${id}`;
  const descriptionId = $derived(description ? `description-${id}` : undefined);

  const getValue = () => value ?? '';

  const setValue = (next: string) => {
    value = next as T;
    onChange?.(next as T);
  };

  const handleInput = (text: string) => {
    inputText = text;
    onSearch(text);
  };

  const handleClick = (input: HTMLInputElement) => {
    setOpen(true);
    input.select();
  };

  const getOpen = () => open;

  const setOpen = (next: boolean) => {
    if (next === open) {
      return;
    }

    open = next;
    onOpenChange?.(next);

    if (!next) {
      inputText = selectedLabel;
    }
  };
</script>

<div class={cleanClass('flex w-full flex-col gap-1', className)}>
  {#if label}
    <Label id={labelId} for={inputId} {label} requiredIndicator={required === 'indicator'} {...labelProps} {size} />
  {/if}

  {#if description}
    <FieldDescription id={descriptionId} {description} color="muted" class="mb-2" />
  {/if}

  <Combobox.Root
    type="single"
    bind:value={getValue, setValue}
    bind:open={getOpen, setOpen}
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
        aria-describedby={joinIds(descriptionId, helperTextId())}
        aria-invalid={invalid || undefined}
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
    <OptionList
      {options}
      {size}
      {shape}
      {item}
      anchor={containerRef}
      loading={status === 'loading'}
      failed={status === 'error'}
      emptyText={t(status === 'error' ? 'search_failed' : 'search_no_results', translations)}
    />
  </Combobox.Root>
</div>
