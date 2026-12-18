<script lang="ts">
  import { Accordion, AccordionItem, Text } from '@immich/ui';
</script>

<Accordion>
  <AccordionItem title="Email" description="Send notifications by email">
    <Text>SMTP server settings.</Text>
  </AccordionItem>
  <AccordionItem title="Webhooks" description="Not available on this server" disabled>
    <Text>Webhook settings.</Text>
  </AccordionItem>
</Accordion>
