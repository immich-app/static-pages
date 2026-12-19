<script lang="ts">
  import { Field, SearchInput, Stack, Text } from '@immich/ui';

  const places = ['Amsterdam', 'Barcelona', 'Berlin', 'Lisbon', 'London', 'Paris', 'Prague', 'Rome'];

  let value = $state('');
  let query = $state('');
  const results = $derived(places.filter((place) => place.toLowerCase().includes(query.toLowerCase())));
</script>

<Stack gap={4}>
  <Field label="Search places">
    <SearchInput bind:value debounce={300} onSearch={() => (query = value)} onReset={() => (query = '')} />
  </Field>
  <Text>{results.join(', ') || 'No places'}</Text>
</Stack>
