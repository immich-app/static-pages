<script lang="ts">
  import { Button, Skeleton, Text, VStack } from '@immich/ui';

  let loading = $state(true);
</script>

<VStack gap={4} class="items-start">
  <Button size="small" onclick={() => (loading = !loading)}>{loading ? 'Finish loading' : 'Load again'}</Button>
  <section aria-busy={loading} class="w-full">
    {#if loading}
      <VStack gap={2} class="items-start">
        <Skeleton height={20} width="30%" />
        <Skeleton height={14} width="100%" />
        <Skeleton height={14} width="80%" />
      </VStack>
    {:else}
      <Text fontWeight="bold">Storage</Text>
      <Text>You have used 12.4 GiB of 100 GiB across 8,210 photos and 312 videos.</Text>
    {/if}
  </section>
</VStack>
