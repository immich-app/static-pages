<script lang="ts">
  import { Field, SearchInput, Stack, Text } from '@immich/ui';

  let value = $state('');
  let submitted = $state('');
</script>

<Stack gap={4}>
  <Field label="Search albums">
    <SearchInput bind:value placeholder="Album name" onSearch={({ force }) => force && (submitted = value)} />
  </Field>
  <Text>Value: {value}</Text>
  <Text>Submitted on Enter: {submitted}</Text>
</Stack>
