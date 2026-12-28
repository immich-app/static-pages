<script lang="ts" generics="T extends string">
  import { getFieldContext, getFieldHelperTextId } from '#lib/common/context.svelte.js';
  import Icon from '#lib/components/Icon/Icon.svelte';
  import Label from '#lib/components/Label/Label.svelte';
  import Tooltip from '#lib/components/Tooltip/Tooltip.svelte';
  import OptionList from '#lib/internal/OptionList.svelte';
  import { styleVariants } from '#lib/styles.js';
  import type { SelectCommonProps, SelectOption } from '#lib/types.js';
  import FieldDescription from '#lib/internal/FieldDescription.svelte';
  import { cleanClass, generateId, joinIds } from '#lib/utilities/internal.js';
  import { mdiChevronDown } from '@mdi/js';
  import { Select } from 'bits-ui';
  import { tv } from 'tailwind-variants';

  type Props = {
    multiple?: boolean;
    values: T[];
    asLabel?: (items: SelectOption<T>[]) => string;
    onChange?: (values: T[]) => void;
    onSelect?: (items: SelectOption<T>[]) => void;
  } & SelectCommonProps<T>;

  let {
    options: optionsOrItems,
    shape = 'semi-round',
    size: initialSize,
    multiple = false,
    values = $bindable([]),
    onChange,
    onSelect: onItemChange,
    asLabel = (options: SelectOption<T>[]) => options.map(({ label }) => label).join(', '),
    placeholder,
    class: className,
    title,
  }: Props = $props();

  const asOptions = (items: string[] | SelectOption<T>[]) => {
    return items.map((item) => {
      if (typeof item === 'string') {
        return { value: item as T, label: item };
      }

      const label = item.label ?? item.value;
      return { ...item, label };
    });
  };

  const context = getFieldContext();
  const helperTextId = getFieldHelperTextId();
  const { label, description, required, invalid, disabled, ...labelProps } = $derived(context());
  const size = $derived(initialSize ?? labelProps.size ?? 'small');
  const roundedSize = $derived(shape === 'semi-round' ? size : undefined);
  const options = $derived(asOptions(optionsOrItems));

  const findOption = (value: string) => options.find((option) => option.value === value);
  const valuesToOptions = (values: T[]) =>
    values.map((element) => findOption(element)).filter((item) => item !== undefined);

  let open = $state(false);
  let triggerRef = $state<HTMLButtonElement | null>(null);
  const getInternalValue = () => (multiple ? values : (values[0] ?? '')) as never;
  const selectedLabel = $derived(asLabel(valuesToOptions(values)));

  const id = generateId();
  const triggerId = `trigger-${id}`;
  const descriptionId = $derived(description ? `description-${id}` : undefined);

  const triggerStyles = tv({
    base: 'w-full gap-1 p-0 text-start ring-1 ring-gray-200 outline-none focus-visible:outline-none dark:ring-neutral-900',
    variants: {
      disabled: {
        true: 'cursor-not-allowed',
        false: 'cursor-pointer',
      },
      shape: styleVariants.shape,
      roundedSize: styleVariants.inputRoundedSize,
      invalid: {
        true: 'ring-danger-300 dark:ring-danger-300 focus-visible:ring-danger dark:focus-visible:ring-danger',
        false: 'focus-visible:ring-primary dark:focus-visible:ring-primary',
      },
    },
  });

  const containerStyles = tv({
    base: 'flex w-full items-center bg-gray-100 dark:bg-gray-800',
    variants: {
      shape: styleVariants.shape,
      roundedSize: styleVariants.inputRoundedSize,
      disabled: {
        true: 'bg-light-300 dark:bg-gray-900',
        false: '',
      },
    },
  });

  const valueStyles = tv({
    base: 'block w-full min-w-0 flex-1 truncate py-2.5 text-start',
    variants: {
      textSize: styleVariants.textSize,
      height: {
        tiny: 'h-9',
        small: 'h-10',
        medium: 'h-11',
        large: 'h-12',
        giant: 'h-12',
      },
      leadingPadding: {
        base: 'ps-4',
        icon: 'ps-0',
      },
      trailingPadding: {
        base: 'pe-4',
        icon: 'pe-0',
      },
      roundedSize: styleVariants.inputRoundedSize,
    },
  });

  const setInternalValue = (newValues: never) => {
    const nextValues = [newValues].flat() as T[];
    values = nextValues;
    onChange?.(nextValues);
    onItemChange?.(valuesToOptions(nextValues));
  };
</script>

<div class={cleanClass('flex w-full flex-col gap-1', className)}>
  {#if label}
    <Label
      {...labelProps}
      {label}
      {size}
      requiredIndicator={required === 'indicator'}
      for={triggerId}
      onclick={() => {
        if (disabled) {
          return;
        }
        open = true;
        triggerRef?.focus();
      }}
    />
  {/if}

  {#if description}
    <FieldDescription id={descriptionId} {description} color="muted" class="mb-2" />
  {/if}

  <Select.Root
    type={multiple ? 'multiple' : 'single'}
    bind:value={getInternalValue, setInternalValue}
    bind:open
    items={options}
  >
    <Tooltip text={title}>
      {#snippet child({ props })}
        <Select.Trigger
          bind:ref={triggerRef}
          {...props}
          {disabled}
          id={triggerId}
          class={triggerStyles({
            disabled,
            invalid,
            shape,
            roundedSize,
          })}
          aria-describedby={joinIds(descriptionId, helperTextId())}
          aria-invalid={invalid || undefined}
          aria-label={label ? undefined : placeholder}
        >
          <div
            class={containerStyles({
              disabled,
              shape,
              roundedSize,
            })}
          >
            <span
              class={cleanClass(
                valueStyles({
                  textSize: size,
                  height: size,
                  leadingPadding: 'base',
                  trailingPadding: 'icon',
                  roundedSize,
                }),
                !selectedLabel && placeholder && 'text-gray-600 dark:text-gray-400',
              )}
            >
              {selectedLabel || placeholder}
            </span>

            <Icon icon={mdiChevronDown} class={cleanClass('mx-3 shrink-0')} aria-hidden />
          </div>
        </Select.Trigger>
      {/snippet}
    </Tooltip>
    <OptionList {options} {size} {shape} />
  </Select.Root>
</div>
