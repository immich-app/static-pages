<script lang="ts">
  import { Accordion, AccordionItem, Text } from '@immich/ui';
</script>

<Accordion class="gap-2">
  <AccordionItem
    title="Library"
    description="Scan and watch external libraries"
    class="border-success/40 data-[state=open]:border-success"
  >
    <Text>Scan schedule and file watching.</Text>
  </AccordionItem>
  <AccordionItem title="Storage template" description="Where uploaded files go" class="rounded-md">
    <Text>Folder and file name template.</Text>
  </AccordionItem>
</Accordion>
