<script lang="ts">
  import { Skeleton, VStack } from '@immich/ui';
</script>

<VStack gap={2} class="items-start">
  <Skeleton width={240} height={24} />
  <Skeleton width="50%" height="2rem" />
  <Skeleton class="h-10 w-full" />
</VStack>
