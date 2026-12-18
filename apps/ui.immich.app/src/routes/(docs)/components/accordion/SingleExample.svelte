<script lang="ts">
  import { Accordion, AccordionItem, Text } from '@immich/ui';
</script>

<Accordion type="single">
  <AccordionItem title="Thumbnails" description="Size and quality of thumbnails" open>
    <Text>Opening another section closes this one.</Text>
  </AccordionItem>
  <AccordionItem title="Previews" description="Size and quality of previews">
    <Text>Only one section is open at a time.</Text>
  </AccordionItem>
  <AccordionItem title="Full-size" description="Converted full-size images">
    <Text>Used when the original cannot be shown in the browser.</Text>
  </AccordionItem>
</Accordion>
