<script lang="ts">
  import { Combobox, Field, Stack, Text, type ComboboxOption } from '@immich/ui';

  const countries: ComboboxOption[] = [
    { label: 'Australia', value: 'AU' },
    { label: 'Brazil', value: 'BR' },
    { label: 'Canada', value: 'CA' },
    { label: 'Germany', value: 'DE' },
    { label: 'Japan', value: 'JP' },
    { label: 'Netherlands', value: 'NL' },
    { label: 'New Zealand', value: 'NZ' },
    { label: 'Norway', value: 'NO' },
    { label: 'United Kingdom', value: 'GB' },
    { label: 'United States', value: 'US' },
  ];

  let value = $state<string>();
</script>

<Stack class="max-w-80" gap={8}>
  <Field label="Country">
    <Combobox options={countries} bind:value placeholder="Search countries" />
  </Field>

  <Field label="Country" description="Where the photo was taken">
    <Combobox options={countries} value="JP" />
  </Field>

  <Field label="Country" required="indicator">
    <Combobox options={countries} />
  </Field>

  <Field label="Country" disabled>
    <Combobox options={countries} value="CA" />
  </Field>

  <Combobox options={countries} placeholder="Without a label" />

  <Text>Selected: {value ?? 'none'}</Text>
</Stack>
