<script lang="ts">
  import { Portal, Text } from '@immich/ui';
</script>

<div id="portal-target-example" class="rounded-lg border p-4">
  <Text fontWeight="bold">Target</Text>
</div>

<Portal to="#portal-target-example">
  <Text color="primary">Rendered inside the target</Text>
</Portal>
