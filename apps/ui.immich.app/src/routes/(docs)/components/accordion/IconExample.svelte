<script lang="ts">
  import { Accordion, AccordionItem, Text } from '@immich/ui';
  import { mdiAccountOutline, mdiApi, mdiBellOutline } from '@mdi/js';
</script>

<Accordion>
  <AccordionItem icon={mdiAccountOutline} title="Account" description="Manage your account">
    <Text>Name, email and storage quota.</Text>
  </AccordionItem>
  <AccordionItem icon={mdiApi} title="API keys" description="Manage your API keys">
    <Text>Create and revoke keys for scripts and apps.</Text>
  </AccordionItem>
  <AccordionItem icon={mdiBellOutline} title="Notifications" description="Manage your notifications">
    <Text>Email and in-app notifications.</Text>
  </AccordionItem>
</Accordion>
