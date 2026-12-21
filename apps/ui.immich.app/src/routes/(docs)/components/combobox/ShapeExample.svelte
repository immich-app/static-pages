<script lang="ts">
  import { Combobox, Field, Stack, type ComboboxOption } from '@immich/ui';

  const options: ComboboxOption[] = [
    { label: 'Angular', value: 'angular' },
    { label: 'React', value: 'react' },
    { label: 'Svelte', value: 'svelte' },
    { label: 'Vue', value: 'vue' },
  ];
</script>

<Stack class="max-w-80">
  <Field label="Round">
    <Combobox {options} shape="round" placeholder="Round" />
  </Field>

  <Field label="Semi-Round">
    <Combobox {options} shape="semi-round" placeholder="Semi-Round" />
  </Field>

  <Field label="Rectangle">
    <Combobox {options} shape="rectangle" placeholder="Rectangle" />
  </Field>
</Stack>
