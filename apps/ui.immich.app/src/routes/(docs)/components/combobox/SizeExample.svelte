<script lang="ts">
  import ComponentSizes from '#lib/components/ComponentSizes.svelte';
  import { Combobox, Field, Stack, type ComboboxOption } from '@immich/ui';

  const options: ComboboxOption[] = [
    { label: 'Angular', value: 'angular' },
    { label: 'React', value: 'react' },
    { label: 'Svelte', value: 'svelte' },
    { label: 'Vue', value: 'vue' },
  ];
</script>

<Stack class="max-w-80">
  <ComponentSizes>
    {#snippet child({ size, label })}
      <Field {label} {size}>
        <Combobox {options} placeholder={label} />
      </Field>
    {/snippet}
  </ComponentSizes>
</Stack>
