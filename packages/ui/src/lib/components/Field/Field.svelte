<script lang="ts">
  import {
    getFormContext,
    setChildContext,
    setFieldContext,
    setFieldHelperTextContext,
  } from '#lib/common/context.svelte.js';
  import { ChildKey } from '#lib/constants.js';
  import type { FieldContext } from '#lib/types.js';
  import { cleanClass } from '#lib/utilities/internal.js';
  import { type Snippet } from 'svelte';

  type Props = FieldContext & {
    name?: string;
    ignoreOrder?: boolean;
    class?: string;
    children: Snippet;
  };

  const { name, ignoreOrder, class: className, children, ...props }: Props = $props();

  const getForm = getFormContext();
  const dirty = $derived(props.dirty ?? (name ? getForm()?.isDirty(name, { ignoreOrder }) : undefined));
  const state = $derived({ ...props, dirty });

  setFieldContext(() => state);

  const { getByKey } = setChildContext(ChildKey.Field);
  const helperTextChild = $derived(getByKey(ChildKey.HelperText));

  const id = $props.id();
  const helperTextId = $derived(helperTextChild ? `helper-text-${id}` : undefined);

  setFieldHelperTextContext(() => helperTextId);
</script>

<div class={cleanClass('w-full', className)}>
  {@render children()}
  {#if helperTextChild}
    <div id={helperTextId}>
      {@render helperTextChild.children?.()}
    </div>
  {/if}
</div>
