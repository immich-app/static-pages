<script lang="ts">
  import { HStack, Skeleton } from '@immich/ui';
</script>

<HStack gap={4}>
  <Skeleton width={96} height={64} shape="rectangle" />
  <Skeleton width={96} height={64} shape="semi-round" />
  <Skeleton width={64} height={64} shape="round" />
</HStack>
