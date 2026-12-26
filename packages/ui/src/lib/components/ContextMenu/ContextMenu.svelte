<script lang="ts">
  import Icon from '#lib/components/Icon/Icon.svelte';
  import Link from '#lib/components/Link/Link.svelte';
  import Text from '#lib/components/Text/Text.svelte';
  import { zIndex } from '#lib/constants.js';
  import { styleVariants } from '#lib/styles.js';
  import { shortcutLabel, toAriaShortcut } from '#lib/actions/shortcut.js';
  import { type ActionItem, type ContextMenuProps, type MenuPoint } from '#lib/types.js';
  import { getVisibleMenuItems, isMenuItemType } from '#lib/utilities/common.js';
  import { asArray, cleanClass, generateId } from '#lib/utilities/internal.js';
  import { DropdownMenu } from 'bits-ui';
  import { fly } from 'svelte/transition';
  import { tv } from 'tailwind-variants';

  let {
    onClose,
    items,
    bottomItems,
    size = 'medium',
    target,
    position = 'top-left',
    class: className,
    ...restProps
  }: ContextMenuProps = $props();

  const itemStyles = tv({
    base: 'data-highlighted:bg-light-200 flex items-center gap-1 rounded-lg p-1 text-start outline-none hover:cursor-pointer data-disabled:cursor-not-allowed data-disabled:opacity-50',
    variants: {
      color: styleVariants.textColor,
      inset: {
        true: 'mx-1',
      },
    },
  });

  const wrapperStyles = tv({
    base: 'bg-light-100 dark:border-light-300 flex flex-col gap-1 overflow-hidden rounded-xl border py-1 shadow-sm outline-none',
    variants: {
      size: {
        tiny: 'w-32',
        small: 'w-48',
        medium: 'w-3xs',
        large: 'w-sm',
        giant: 'w-lg',
        full: 'w-full',
      },
    },
  });

  const getAlignment = (
    align: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right',
  ): { align: 'start' | 'center' | 'end'; side: 'top' | 'right' | 'bottom' | 'left' } => {
    switch (align) {
      case 'top-left': {
        return {
          align: 'start',
          side: 'bottom',
        };
      }
      case 'top-right': {
        return {
          align: 'end',
          side: 'bottom',
        };
      }
      case 'bottom-left': {
        return {
          align: 'start',
          side: 'top',
        };
      }
      case 'bottom-right': {
        return {
          align: 'end',
          side: 'top',
        };
      }

      default: {
        return {
          align: 'start',
          side: 'bottom',
        };
      }
    }
  };

  const id = generateId();

  const itemAria = (item: ActionItem, key: string) => ({
    'aria-labelledby': `${key}-title`,
    'aria-describedby': item.description ? `${key}-description` : undefined,
    'aria-keyshortcuts':
      asArray(item.shortcuts)
        .map((shortcut) => toAriaShortcut(shortcut))
        .join(' ') || undefined,
  });

  const filteredItems = $derived(getVisibleMenuItems(items));
  const filteredBottomItems = $derived(
    getVisibleMenuItems(bottomItems).filter((item): item is ActionItem => !isMenuItemType(item)),
  );

  const toAnchor = (target: HTMLElement | MenuPoint) =>
    target instanceof HTMLElement
      ? { anchor: target, alignOffset: target.clientWidth / 2, sideOffset: -target.clientHeight / 2 }
      : {
          anchor: { getBoundingClientRect: () => new DOMRect(target.x, target.y, 0, 0) },
          alignOffset: 0,
          sideOffset: 0,
        };

  const { anchor, alignOffset, sideOffset } = $derived(toAnchor(target));
  const { side, align } = $derived(getAlignment(position));
  const portalTarget = document.fullscreenElement ?? undefined;
</script>

{#snippet itemIcon(item: ActionItem)}
  {#if item.icon}
    <Icon icon={item.icon} class="m-2 shrink-0" />
  {/if}
{/snippet}

{#snippet itemText(item: ActionItem, key: string)}
  {@const shortcut = asArray(item.shortcuts)[0]}
  {@render itemIcon(item)}
  <span class="flex grow flex-col py-1 pe-2 select-none">
    <span class="flex items-baseline justify-between gap-4">
      <Text inline id="{key}-title" class="font-medium" size="medium">{item.title}</Text>
      {#if shortcut}
        <Text inline size="small" color="muted">{shortcutLabel(shortcut)}</Text>
      {/if}
    </span>
    {#if item.description}
      <Text inline id="{key}-description" size="small" color="muted">{item.description}</Text>
    {/if}
  </span>
{/snippet}

<DropdownMenu.Root open={true} onOpenChange={() => onClose()}>
  <DropdownMenu.Portal to={portalTarget}>
    <DropdownMenu.Content forceMount customAnchor={anchor} {side} {align} {alignOffset} {sideOffset}>
      {#snippet child({ wrapperProps, props, open })}
        {#if open}
          <div {...wrapperProps} class={zIndex.ContextMenu}>
            <div {...props} {...restProps} class={cleanClass(wrapperStyles({ size }), className)} transition:fly>
              {#each filteredItems as item, i (i)}
                {#if isMenuItemType(item)}
                  <DropdownMenu.Separator class="dark:border-light-300 my-0.5 border-t" />
                {:else if 'href' in item && !item.disabled}
                  <DropdownMenu.Item>
                    {#snippet child({ props })}
                      <Link
                        underline={false}
                        {...props}
                        {...itemAria(item, `${id}-${i}`)}
                        onclick={(event: MouseEvent) => item.onAction?.({ action: item, event })}
                        href={item.href}
                        class={itemStyles({ color: item.color, inset: true })}
                      >
                        {@render itemText(item, `${id}-${i}`)}
                      </Link>
                    {/snippet}
                  </DropdownMenu.Item>
                {:else}
                  <DropdownMenu.Item
                    textValue={item.title}
                    disabled={item.disabled}
                    {...itemAria(item, `${id}-${i}`)}
                    closeOnSelect
                    onSelect={(event) => item.onAction?.({ action: item, event })}
                    class={itemStyles({ color: item.color, inset: true })}
                  >
                    {@render itemText(item, `${id}-${i}`)}
                  </DropdownMenu.Item>
                {/if}
              {/each}

              {#if filteredBottomItems.length > 0}
                <DropdownMenu.Separator class="dark:border-light-300 my-0.5 border-t" />
                <div class="flex gap-1 px-1">
                  {#each filteredBottomItems as item, i (i)}
                    {#if item.icon}
                      {#if 'href' in item}
                        <DropdownMenu.Item>
                          {#snippet child({ props })}
                            <Link
                              underline={false}
                              {...props}
                              onclick={(event: MouseEvent) => item.onAction?.({ action: item, event })}
                              href={item.href}
                              class={itemStyles({ color: item.color })}
                            >
                              {@render itemIcon(item)}
                            </Link>
                          {/snippet}
                        </DropdownMenu.Item>
                      {:else}
                        <DropdownMenu.Item
                          textValue={item.title}
                          closeOnSelect
                          onSelect={(event) => item.onAction({ action: item, event })}
                          title={item.title}
                          class={itemStyles({ color: item.color })}
                        >
                          {@render itemIcon(item)}
                        </DropdownMenu.Item>
                      {/if}
                    {/if}
                  {/each}
                </div>
              {/if}
            </div>
          </div>
        {/if}
      {/snippet}
    </DropdownMenu.Content>
  </DropdownMenu.Portal>
</DropdownMenu.Root>
