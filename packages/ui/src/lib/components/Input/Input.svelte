<script lang="ts">
  import { getFieldContext, getFieldHelperTextId } from '#lib/common/context.svelte.js';
  import Label from '#lib/components/Label/Label.svelte';
  import Text from '#lib/components/Text/Text.svelte';
  import InputIcon from '#lib/internal/InputIcon.svelte';
  import { inputContainerStyles, inputStyles } from '#lib/styles.js';
  import type { InputProps } from '#lib/types.js';
  import FieldDescription from '#lib/internal/FieldDescription.svelte';
  import { cleanClass, joinIds } from '#lib/utilities/internal.js';
  import { tv } from 'tailwind-variants';

  let {
    ref = $bindable(null),
    containerRef = $bindable(null),
    shape = 'semi-round',
    size: initialSize,
    class: className,
    value = $bindable<string>(),
    leadingIcon,
    trailingIcon,
    trailingText,
    inputSize,
    'aria-describedby': ariaDescribedBy,
    ...restProps
  }: InputProps = $props();

  const context = getFieldContext();
  const helperTextId = getFieldHelperTextId();

  const { label, description, readOnly, required, invalid, disabled, ...labelProps } = $derived(context());
  const size = $derived(initialSize ?? labelProps.size ?? 'small');

  const trailingTextStyles = tv({
    variants: {
      padding: {
        base: 'px-4',
        icon: 'ps-4',
      },
    },
  });

  const id = $props.id();
  const inputId = `input-${id}`;
  const labelId = `label-${id}`;
  const descriptionId = $derived(description ? `description-${id}` : undefined);
</script>

<div class="flex w-full flex-col gap-1 peer">
  {#if label}
    <Label id={labelId} for={inputId} {label} requiredIndicator={required === 'indicator'} {...labelProps} {size} />
  {/if}

  {#if description}
    <FieldDescription id={descriptionId} {description} color="muted" class="mb-2" />
  {/if}

  <div
    bind:this={containerRef}
    class={cleanClass(
      inputContainerStyles({
        shape,
        roundedSize: shape === 'semi-round' ? size : undefined,
        invalid,
      }),
      className,
    )}
    data-disabled={disabled || undefined}
  >
    <InputIcon icon={leadingIcon} {size} {disabled} />

    <input
      id={inputId}
      aria-labelledby={label && labelId}
      required={!!required}
      aria-required={!!required}
      {disabled}
      aria-disabled={disabled}
      aria-describedby={joinIds(descriptionId, helperTextId(), ariaDescribedBy)}
      aria-invalid={invalid || undefined}
      readonly={readOnly}
      size={inputSize}
      aria-readonly={readOnly}
      class={inputStyles({
        textSize: size,
        leadingPadding: leadingIcon ? 'icon' : 'base',
        trailingPadding: trailingIcon || trailingText ? 'icon' : 'base',
        roundedSize: shape === 'semi-round' ? size : undefined,
      })}
      bind:this={ref}
      bind:value
      {...restProps}
    />
    {#if trailingText}
      <Text {size} color="muted" class={trailingTextStyles({ padding: trailingIcon ? 'icon' : 'base' })}>
        {trailingText}
      </Text>
    {/if}

    <InputIcon icon={trailingIcon} {size} />
  </div>
</div>

<style>
  input::-ms-reveal {
    display: none;
  }
</style>
