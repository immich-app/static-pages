<script lang="ts">
  import { getAccordionContext } from '#lib/common/context.svelte.js';
  import Icon from '#lib/components/Icon/Icon.svelte';
  import type { AccordionItemProps } from '#lib/types.js';
  import { cleanClass, generateId } from '#lib/utilities/internal.js';
  import { mdiChevronDown } from '@mdi/js';
  import { Accordion } from 'bits-ui';
  import { onDestroy } from 'svelte';
  import { slide } from 'svelte/transition';

  let {
    title,
    description,
    icon,
    open = $bindable(false),
    onOpenChange,
    disabled = false,
    ref = $bindable(null),
    class: className,
    children,
    ...restProps
  }: AccordionItemProps = $props();

  const value = generateId();
  const titleId = `${value}-title`;
  const descriptionId = `${value}-description`;

  const unregister = getAccordionContext().register({
    value,
    isOpen: () => open,
    setOpen: (next) => {
      if (next === open) {
        return;
      }

      open = next;
      onOpenChange?.(next);
    },
  });

  onDestroy(unregister);
</script>

<Accordion.Item
  bind:ref
  {value}
  {disabled}
  class={cleanClass(
    'border-primary/20 data-[state=open]:border-primary/60 w-full rounded-2xl border-2 px-6 py-4 transition-all data-[state=open]:shadow-md',
    className,
  )}
  {...restProps}
>
  <Accordion.Header level={2}>
    <Accordion.Trigger
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      class="group outline-primary flex w-full cursor-pointer items-center justify-between gap-4 rounded-lg text-start outline-offset-4 focus-visible:outline-2 data-disabled:cursor-not-allowed data-disabled:opacity-50"
    >
      <span class="flex min-w-0 flex-col gap-1">
        <span class="text-primary flex items-center gap-2 font-medium">
          {#if icon}
            <Icon {icon} size="1.5rem" class="shrink-0" aria-hidden />
          {/if}
          <span id={titleId}>{title}</span>
        </span>
        {#if description}
          <span id={descriptionId} class="text-sm text-gray-600 dark:text-gray-400">{description}</span>
        {/if}
      </span>
      <span
        class="group-hover:bg-primary/10 flex shrink-0 items-center justify-center rounded-full p-2 transition-colors group-data-disabled:bg-transparent"
      >
        <Icon
          icon={mdiChevronDown}
          size="1.25rem"
          class="transition-transform duration-200 group-data-[state=open]:rotate-180"
          aria-hidden
        />
      </span>
    </Accordion.Trigger>
  </Accordion.Header>
  <Accordion.Content forceMount>
    {#snippet child({ props, open: contentOpen })}
      {#if contentOpen}
        <div {...props} transition:slide={{ duration: 150 }}>
          <div class="pt-4">
            {@render children()}
          </div>
        </div>
      {/if}
    {/snippet}
  </Accordion.Content>
</Accordion.Item>
