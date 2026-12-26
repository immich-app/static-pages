<script lang="ts">
  import type { PortalProps } from '#lib/types.js';
  import { Portal } from 'bits-ui';

  const { to = 'body', disabled = false, children }: PortalProps = $props();
</script>

<Portal {to} {disabled} {children} />
