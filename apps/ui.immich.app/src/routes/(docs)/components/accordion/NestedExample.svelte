<script lang="ts">
  import { Accordion, AccordionItem, Switch, Field } from '@immich/ui';
  import { mdiImageOutline } from '@mdi/js';
</script>

<Accordion>
  <AccordionItem icon={mdiImageOutline} title="Image settings" description="Manage generated images" open>
    <Accordion>
      <AccordionItem title="Thumbnail settings" description="Manage the resolution of thumbnails">
        <Field label="Generate thumbnails">
          <Switch checked />
        </Field>
      </AccordionItem>
      <AccordionItem title="Preview settings" description="Manage the resolution of previews">
        <Field label="Generate previews">
          <Switch />
        </Field>
      </AccordionItem>
    </Accordion>
  </AccordionItem>
</Accordion>
