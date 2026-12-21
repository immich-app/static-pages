<script lang="ts">
  import { Field, SearchInput, Stack, Text } from '@immich/ui';

  let query = $state('');
</script>

<Stack gap={4}>
  <Field label="Search albums">
    <SearchInput placeholder="Album name" onSearch={(value) => (query = value)} onReset={() => (query = '')} />
  </Field>
  <Text>Searched: {query}</Text>
</Stack>
