<script lang="ts">
  import { HStack, Skeleton, VStack } from '@immich/ui';
</script>

<HStack gap={4}>
  <Skeleton width={48} height={48} shape="round" />
  <VStack gap={2} class="grow items-start">
    <Skeleton height={16} width="40%" />
    <Skeleton height={12} width="70%" />
  </VStack>
</HStack>
