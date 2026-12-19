<script lang="ts">
  import { goto } from '$app/navigation';
  import LinkableHeading from '$common/components/LinkableHeading.svelte';
  import ApiAdminRouteBadge from '#lib/components/ApiAdminRouteBadge.svelte';
  import ApiAuthBadge from '#lib/components/ApiAuthBadge.svelte';
  import ApiHistory from '#lib/components/ApiHistory.svelte';
  import ApiParams from '#lib/components/ApiParams.svelte';
  import ApiPermission from '#lib/components/ApiPermission.svelte';
  import ApiPlayground from '#lib/components/ApiPlayground.svelte';
  import ApiPublicRouteBadge from '#lib/components/ApiPublicRouteBadge.svelte';
  import ApiSchema from '#lib/components/ApiSchema.svelte';
  import ApiState from '#lib/components/ApiState.svelte';
  import { getEndpointMetadata } from '#lib/services/metadata.js';
  import { getAuthMethods, getEndpointColor, getOpenApi, isRef } from '#lib/services/open-api.js';
  import {
    Alert,
    Button,
    CommandPaletteDefaultProvider,
    Heading,
    Icon,
    Link,
    SiteMetadata,
    Stack,
    Text,
    type ActionItem,
  } from '@immich/ui';
  import { mdiAlertCircle, mdiArrowLeft, mdiArrowRight } from '@mdi/js';
  import { type PageData } from './$types';

  type Props = {
    data: PageData;
  };

  const { data }: Props = $props();

  const endpoint = $derived(data.endpoint);
  const tag = $derived(data.tag);

  const { fromRef, getById } = getOpenApi();

  const replacementId = $derived(endpoint?.history?.find((item) => item.state === 'Deprecated')?.replacementId);
  const authMethods = $derived(getAuthMethods(endpoint));
  const replacementEndpoint = $derived(replacementId ? getById(replacementId) : undefined);
</script>

<SiteMetadata page={getEndpointMetadata(endpoint)} />

{#key endpoint.operationId}
  <CommandPaletteDefaultProvider
    name="Endpoints"
    actions={[
      {
        icon: mdiArrowLeft,
        title: 'Previous endpoint',
        iconClass: '',
        text: 'previous',
        $if: () => !!endpoint.previous,
        onAction: () => goto(endpoint.previous!.href),
        shortcuts: { key: 'ArrowLeft' },
      },
      {
        icon: mdiArrowRight,
        title: 'Next endpoint',
        iconClass: '',
        text: 'next',
        $if: () => !!endpoint.next,
        onAction: () => goto(endpoint.next!.href),
        shortcuts: { key: 'ArrowRight' },
      },
    ].filter(Boolean) as ActionItem[]}
  />
{/key}

<Stack gap={8}>
  <section>
    <div>
      <div class="mb-1">
        <div class="flex flex-col gap-0.5">
          <Heading size="large" tag="h1">
            {endpoint.summary || endpoint.operationId}
          </Heading>
          {#if endpoint.description}
            <Text color="muted">{endpoint.description}</Text>
          {/if}
        </div>
      </div>

      <div class="flex flex-wrap gap-x-1">
        {#if endpoint.state}
          <div class="my-1">
            <ApiState state={endpoint.state} />
          </div>
        {/if}

        {#if endpoint.adminRoute}
          <div class="my-1">
            <ApiAdminRouteBadge />
          </div>
        {/if}

        {#if authMethods.length > 0}
          <div class="my-1">
            <ApiAuthBadge methods={authMethods} />
          </div>
        {/if}

        {#if endpoint.publicRoute}
          <div class="my-1">
            <ApiPublicRouteBadge />
          </div>
        {/if}

        {#if endpoint.permission}
          <div class="my-1">
            <ApiPermission value={endpoint.permission} />
          </div>
        {/if}
      </div>

      <Text size="giant" fontWeight="bold" class="mt-2 flex flex-col md:flex-row md:items-center md:justify-between">
        <span
          class="group flex w-full flex-col gap-2 md:flex-row md:items-center md:justify-between {endpoint.deprecated
            ? 'text-gray-500 italic'
            : ''}"
        >
          <span class="flex gap-2">
            <span class={getEndpointColor(endpoint)}>{endpoint.method}</span>
            <span>{endpoint.route}</span>
          </span>
          <span class="text-muted">{endpoint.operationId}</span>
        </span>
      </Text>
    </div>
    <hr class="mt-4 border border-subtle" />
  </section>

  {#if endpoint.deprecated}
    <Alert color="danger" title="Deprecated" icon={mdiAlertCircle} shape="rectangle">
      <span class="inline">
        This endpoint has been deprecated. {#if replacementEndpoint}
          Please use <Link href={replacementEndpoint.href}>{replacementEndpoint.operationId}</Link> instead.
        {/if}
      </span>
    </Alert>
  {/if}

  {#if endpoint.params.length > 0}
    <section class="flex flex-col gap-2">
      <LinkableHeading tag="h2" id="parameters" size="small">Parameters</LinkableHeading>
      <ApiParams params={endpoint.params} />
    </section>
  {/if}

  {#if endpoint.queryParams.length > 0}
    <section class="flex flex-col gap-2">
      <LinkableHeading tag="h2" id="query-parameters" size="small">Query Parameters</LinkableHeading>
      <ApiParams params={endpoint.queryParams} />
    </section>
  {/if}

  {#if endpoint.requestBody}
    <section class="flex flex-col gap-2">
      <Heading tag="h2" size="small">Request</Heading>
      <ApiSchema schema={fromRef(endpoint.requestBody)} />
    </section>
  {/if}

  {#if endpoint.responses.length > 0}
    <section class="flex flex-col gap-2">
      {#if endpoint.responses.length === 1 && isRef(endpoint.responses[0].schema)}
        <Heading tag="h2" size="small">Response</Heading>
        <ApiSchema schema={fromRef(endpoint.responses[0].schema)} />
      {:else}
        <Heading tag="h2" size="small">Responses</Heading>
        <div class="flex gap-1 px-4">
          {#each endpoint.responses as response, i (i)}
            <span>{response.status}</span>
            {#if response.status === 204 || !response.contentType}
              - No content
            {/if}
            {#if response.schema}
              - <ApiSchema schema={response.schema} />
            {/if}
          {/each}
        </div>
      {/if}
    </section>
  {/if}

  {#if endpoint.history}
    <section class="flex flex-col gap-2">
      <Heading tag="h2" size="small">History</Heading>
      <ApiHistory history={endpoint.history} />
    </section>
  {/if}

  <ApiPlayground {endpoint} />

  <Stack gap={4}>
    <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {#if endpoint.previous}
        <Button href={endpoint.previous.href} size="giant" fullWidth color="secondary" variant="outline">
          <Stack gap={2} class="w-full">
            <Text size="small">Previous</Text>
            <div class="flex items-center gap-2">
              <Icon icon={mdiArrowLeft} />
              <Text>{tag.name}.{endpoint.previous.operationId}</Text>
            </div>
          </Stack>
        </Button>
      {:else}
        <span></span>
      {/if}

      {#if endpoint.next}
        <Button href={endpoint.next.href} size="giant" fullWidth color="secondary" variant="outline">
          <div class="flex w-full flex-col place-items-end">
            <Text size="small">Next</Text>
            <div class="flex items-center gap-2">
              <Text>{tag.name}.{endpoint.next.operationId}</Text>
              <Icon icon={mdiArrowRight} />
            </div>
          </div>
        </Button>
      {:else}
        <span></span>
      {/if}
    </div>
  </Stack>
</Stack>
