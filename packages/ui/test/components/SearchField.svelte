<script lang="ts">
  import Field from '#lib/components/Field/Field.svelte';
  import SearchInput from '#lib/components/SearchInput/SearchInput.svelte';
  import type { SearchInputProps, Size } from '#lib/types.js';

  const { fieldSize, ...props }: Omit<SearchInputProps, 'value'> & { fieldSize?: Size } = $props();

  let value = $state('');
</script>

<Field label="Search albums" size={fieldSize}>
  <SearchInput bind:value {...props} />
</Field>
<p>Value: {value}</p>
