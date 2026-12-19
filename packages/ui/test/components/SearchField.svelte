<script lang="ts">
  import Field from '#lib/components/Field/Field.svelte';
  import SearchInput from '#lib/components/SearchInput/SearchInput.svelte';
  import type { SearchInputProps } from '#lib/types.js';

  const props: Omit<SearchInputProps, 'value'> = $props();

  let value = $state('');
</script>

<Field label="Search albums">
  <SearchInput bind:value {...props} />
</Field>
<p>Value: {value}</p>
