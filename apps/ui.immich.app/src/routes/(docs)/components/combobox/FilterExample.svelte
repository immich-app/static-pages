<script lang="ts">
  import { Combobox, Field, type ComboboxOption } from '@immich/ui';

  const cameras: ComboboxOption[] = [
    { label: 'Canon EOS R5', value: 'canon-eos-r5' },
    { label: 'Fujifilm X-T5', value: 'fujifilm-x-t5' },
    { label: 'Nikon Z8', value: 'nikon-z8' },
    { label: 'Sony A7 IV', value: 'sony-a7-iv' },
  ];

  const startsWith = (option: ComboboxOption, query: string) =>
    option.label.toLowerCase().startsWith(query.toLowerCase());
</script>

<Field label="Camera" description="Matches the start of the label only" class="max-w-80">
  <Combobox options={cameras} filter={startsWith} placeholder="Search cameras" />
</Field>
