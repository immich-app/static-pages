<script lang="ts">
  import Field from '#lib/components/Field/Field.svelte';
  import AsyncCombobox from '#lib/components/AsyncCombobox/AsyncCombobox.svelte';

  type Person = { id: string; name: string };

  type Props = {
    label: string;
    search: (query: string, options: { signal: AbortSignal }) => Promise<Person[]>;
    selected?: Person;
    debounce?: number;
  };

  let { label, search, selected = $bindable(), debounce }: Props = $props();
</script>

<Field {label}>
  <AsyncCombobox bind:selected {search} {debounce} toOption={(person) => ({ label: person.name, value: person.id })} />
</Field>
<output>Selected: {selected?.name ?? 'none'}</output>
