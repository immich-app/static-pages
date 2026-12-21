<script lang="ts">
  import { Accordion, AccordionItem, Text } from '@immich/ui';

  let open = $state(true);
</script>

<Accordion>
  <AccordionItem title="Account" description="Manage your account" bind:open>
    <Text>Name, email and storage quota.</Text>
  </AccordionItem>
  <AccordionItem title="API keys" description="Manage your API keys">
    <Text>Create and revoke keys for scripts and apps.</Text>
  </AccordionItem>
</Accordion>
<Text class="mt-4">Account open: {open}</Text>
