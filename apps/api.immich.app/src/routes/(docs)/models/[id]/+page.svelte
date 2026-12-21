<script lang="ts">
  import ApiSchema from '#lib/components/ApiSchema.svelte';
  import { getModelMetadata } from '#lib/services/metadata.js';
  import type { ApiModel } from '#lib/services/open-api.js';
  import { Code, Heading, SiteMetadata } from '@immich/ui';
  import type { PageData } from './$types';

  type Props = {
    data: PageData;
  };

  const { data }: Props = $props();

  const model = $derived(data.model);

  const getType = (model: ApiModel) => {
    if (model.enum) {
      return 'Enum';
    }

    return model.format ?? model.type ?? 'Unknown';
  };

  const type = $derived(getType(model));
</script>

<SiteMetadata page={getModelMetadata(model)} />

<Heading size="large" class="mb-2" tag="h1">
  <a href="#{model.name}" id={model.name} class="flex scroll-m-8 gap-2">
    <span>{model.name}</span>
  </a>
</Heading>

<div class="mb-4">
  <Code color="muted">{type}</Code>
</div>

<ApiSchema schema={model} />
