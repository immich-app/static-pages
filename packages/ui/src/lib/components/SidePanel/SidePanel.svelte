<script lang="ts">
  import { isInsideSidePanel, setSidePanelContext } from '#lib/common/context.svelte.js';
  import CloseButton from '#lib/components/CloseButton/CloseButton.svelte';
  import Heading from '#lib/components/Heading/Heading.svelte';
  import IconButton from '#lib/components/IconButton/IconButton.svelte';
  import Scrollable from '#lib/components/Scrollable/Scrollable.svelte';
  import { zIndex } from '#lib/constants.js';
  import { t } from '#lib/services/translation.svelte.js';
  import type { SidePanelProps } from '#lib/types.js';
  import { cleanClass, generateId } from '#lib/utilities/internal.js';
  import { mdiArrowLeft } from '@mdi/js';
  import { onMount } from 'svelte';
  import { prefersReducedMotion } from 'svelte/motion';
  import { fly } from 'svelte/transition';
  import { tv } from 'tailwind-variants';

  let {
    title,
    onClose,
    controls,
    footer,
    children,
    class: className,
    translations,
    ...restProps
  }: SidePanelProps = $props();

  const isSubPanel = isInsideSidePanel();
  setSidePanelContext();

  const headingId = generateId();
  let ref = $state<HTMLElement>();

  const styles = tv({
    base: 'bg-light text-dark flex h-full flex-col outline-none',
    variants: {
      isSubPanel: {
        true: 'absolute inset-0 w-full',
        false: `${zIndex.SidePanel} relative w-90 border-s border-gray-200 max-sm:fixed max-sm:inset-0 max-sm:w-full dark:border-white/10`,
      },
    },
  });

  const slideIn = (node: HTMLElement) => {
    const isRtl = getComputedStyle(node).direction === 'rtl';
    return fly(node, { x: isRtl ? '-100%' : '100%', duration: prefersReducedMotion.current ? 0 : 150 });
  };

  const handleKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.defaultPrevented) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    onClose();
  };

  onMount(() => {
    const trigger = document.activeElement;
    ref?.focus();

    return () => {
      const focusIsLost = document.activeElement === document.body || ref?.contains(document.activeElement);
      if (focusIsLost && trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus();
      }
    };
  });
</script>

<aside
  bind:this={ref}
  tabindex="-1"
  aria-labelledby={headingId}
  class={cleanClass(styles({ isSubPanel }), className)}
  onkeydown={handleKeydown}
  transition:slideIn
  {...restProps}
>
  <header class="flex shrink-0 items-center gap-2 p-2">
    {#if isSubPanel}
      <IconButton
        icon={mdiArrowLeft}
        directional
        shape="round"
        variant="ghost"
        color="secondary"
        aria-label={t('back', translations)}
        onclick={onClose}
      />
    {:else}
      <CloseButton {translations} onclick={onClose} />
    {/if}
    <Heading tag="h2" size="tiny" fontWeight="semi-bold" id={headingId} class="grow truncate text-lg md:text-lg">
      {title}
    </Heading>
    {#if controls}
      <div class="flex shrink-0 items-center gap-1">
        {@render controls()}
      </div>
    {/if}
  </header>

  <Scrollable class="min-h-0 grow">
    {@render children()}
  </Scrollable>

  {#if footer}
    <footer class="shrink-0 border-t border-gray-200 p-2 dark:border-white/10">
      {@render footer()}
    </footer>
  {/if}
</aside>
