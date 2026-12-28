<script lang="ts">
  import { getFieldsetContext, setFieldsetContext } from '#lib/common/context.svelte.js';
  import FieldDescription from '#lib/internal/FieldDescription.svelte';
  import type { FieldsetProps } from '#lib/types.js';
  import { cleanClass } from '#lib/utilities/internal.js';

  const { label, description, disabled = false, class: className, children, ...restProps }: FieldsetProps = $props();

  const parent = getFieldsetContext();
  const isDisabled = $derived(disabled || parent().disabled);

  setFieldsetContext(() => ({ disabled: isDisabled }));

  const id = $props.id();
  const descriptionId = $derived(description ? `description-${id}` : undefined);
</script>

<fieldset
  disabled={isDisabled}
  aria-describedby={descriptionId}
  class={cleanClass('min-w-0', className)}
  {...restProps}
>
  {#if label}
    <legend class="float-start w-full pb-1 text-sm font-semibold">{label}</legend>
  {/if}
  {#if description}
    <FieldDescription id={descriptionId} {description} class="clear-both" />
  {/if}
  <div class={cleanClass('clear-both flex flex-col gap-4', (label || description) && 'pt-3')}>
    {@render children()}
  </div>
</fieldset>
