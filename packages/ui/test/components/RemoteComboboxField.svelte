<script lang="ts">
  import Field from '#lib/components/Field/Field.svelte';
  import RemoteCombobox from '#lib/components/RemoteCombobox/RemoteCombobox.svelte';

  type Person = { id: string; name: string };

  type Props = {
    label: string;
    search: (query: string, options: { signal: AbortSignal }) => Promise<Person[]>;
    selected?: Person;
    delay?: number;
  };

  let { label, search, selected = $bindable(), delay }: Props = $props();
</script>

<Field {label}>
  <RemoteCombobox bind:selected {search} {delay} toOption={(person) => ({ label: person.name, value: person.id })} />
</Field>
<output>Selected: {selected?.name ?? 'none'}</output>
