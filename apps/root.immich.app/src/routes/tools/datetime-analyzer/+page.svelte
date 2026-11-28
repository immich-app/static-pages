<script lang="ts">
  import AnalyzeFilesModal from '#lib/exif/components/AnalyzeFilesModal.svelte';
  import { Constants } from '#lib/exif/constants.js';
  import ResultList from '#lib/exif/components/ResultList.svelte';
  import ResultRows from '#lib/exif/components/ResultRows.svelte';
  import { readFragment } from '#lib/exif/input/fragment.js';
  import { Routes } from '#lib/route.js';
  import { session } from '#lib/exif/session.svelte.js';
  import { goto } from '$app/navigation';
  import { Alert, Button, Heading, Stack, Text, modalManager } from '@immich/ui';
  import { mdiPlus } from '@mdi/js';
  import { onMount } from 'svelte';
  import { FragmentStatus } from '#lib/exif/enums.js';

  const loadFragment = async () => {
    const read = await readFragment(location.hash);
    if (read.status === FragmentStatus.None) {
      return;
    }

    if (read.status === FragmentStatus.UnsupportedVersion) {
      session.fail(
        `This link was made by a newer Immich (input version ${String(read.version)}). This site cannot read it yet.`,
      );
      return;
    }

    if (read.status === FragmentStatus.Invalid) {
      session.fail(read.error);
      return;
    }

    const [item] = await session.add([read.input]);
    await goto(Routes.datetimeAnalyzerInput(item.input.id), { replaceState: true });
  };

  onMount(() => void loadFragment());
</script>

<svelte:window onhashchange={() => void loadFragment()} />

<svelte:head>
  <title>Immich - {Constants.Tool.Name}</title>
</svelte:head>

<Stack gap={8}>
  <Text>See which date, time and time zone Immich gives a photo or video, and how each rule decided.</Text>

  <div>
    <Button shape="round" leadingIcon={mdiPlus} onclick={() => modalManager.show(AnalyzeFilesModal)}>
      Analyze your own
    </Button>
  </div>

  {#if session.error}
    <Alert color="danger">{session.error}</Alert>
  {/if}
  {#each session.warnings as warning (warning)}
    <Alert color="warning" size="small">{warning}</Alert>
  {/each}

  {#if session.items.length > 0}
    <section class="flex flex-col gap-3">
      <Heading size="small" tag="h2">Your files</Heading>
      <ResultList />
    </section>
  {/if}

  <section class="flex flex-col gap-3">
    <Heading size="small" tag="h2">View examples</Heading>
    <ResultRows items={session.examples} />
  </section>
</Stack>
