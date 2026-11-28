<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import PageContent from '#lib/components/PageContent.svelte';
  import { Constants } from '#lib/exif/constants.js';
  import { session } from '#lib/exif/session.svelte.js';
  import { Routes } from '#lib/route.js';
  import {
    AppShell,
    AppShellBar,
    Breadcrumbs,
    Button,
    ControlBar,
    ControlBarHeader,
    ControlBarTitle,
    SiteFooter,
  } from '@immich/ui';
  import { mdiArrowLeft, mdiDeleteOutline } from '@mdi/js';
  import type { Snippet } from 'svelte';

  type Props = {
    children?: Snippet;
  };

  let { children }: Props = $props();

  const id = $derived(page.params.id);
  const item = $derived(id ? session.getById(id) : undefined);
  const fileName = $derived(item?.input.fileName);

  const handleRemove = async (itemId: string) => {
    await goto(Routes.datetimeAnalyzer());
    session.remove(itemId);
  };
</script>

<div class="flex h-dvh flex-col">
  <AppShell class="h-auto min-h-0 grow">
    <AppShellBar class={id ? 'p-0' : undefined}>
      <ControlBar
        closeIcon={mdiArrowLeft}
        translations={{ close: 'Back' }}
        closeOnEsc={false}
        onClose={() => goto(id ? Routes.datetimeAnalyzer() : Routes.tools())}
        static
        shape={id ? 'rectangle' : 'round'}
        variant="filled"
      >
        <ControlBarHeader>
          {#if fileName}
            <ControlBarTitle tag="h1">{fileName}</ControlBarTitle>
          {:else}
            <ControlBarTitle tag="h1">{Constants.Tool.Name}</ControlBarTitle>
          {/if}
        </ControlBarHeader>
      </ControlBar>
      {#if id}
        <div
          class="flex min-h-12 items-center justify-between gap-2 border-b border-light-200 bg-light px-4 py-1 text-sm"
        >
          <Breadcrumbs
            aria-label="Breadcrumbs"
            items={[
              { title: 'Tools', href: Routes.tools() },
              { title: Constants.Tool.Name, href: Routes.datetimeAnalyzer() },
            ]}
          />
          {#if item && !item.example}
            <Button
              size="small"
              variant="ghost"
              color="danger"
              shape="round"
              leadingIcon={mdiDeleteOutline}
              onclick={() => handleRemove(item.input.id)}
            >
              Remove
            </Button>
          {/if}
        </div>
      {/if}
    </AppShellBar>
    <div class="flex h-full flex-col">
      <PageContent class="mx-auto w-full max-w-(--breakpoint-lg)">
        {@render children?.()}
      </PageContent>
      <SiteFooter class="mt-16" />
    </div>
  </AppShell>
</div>
