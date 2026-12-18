<script lang="ts">
  import SiteMetadata from '#lib/components/SiteMetadata/SiteMetadata.svelte';
  import { setSiteMetadata } from '#lib/services/site-metadata.js';
  import type { Metadata, SiteMetadataOptions } from '#lib/utilities/common.js';
  import SiteMetadataLayout from './SiteMetadataLayout.svelte';

  type Props = {
    site: SiteMetadataOptions;
    nested?: SiteMetadataOptions;
    page?: Metadata;
  };

  const { site, nested, page }: Props = $props();

  setSiteMetadata(site);
</script>

{#if nested}
  <SiteMetadataLayout site={nested} {page} />
{:else}
  <SiteMetadata {page} />
{/if}
