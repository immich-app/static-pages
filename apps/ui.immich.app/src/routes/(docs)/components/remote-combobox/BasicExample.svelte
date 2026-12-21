<script lang="ts">
  import { Field, RemoteCombobox, Stack, Text } from '@immich/ui';
  import { searchPeople, type Person } from './people.js';

  let person = $state<Person>();
</script>

<Stack class="max-w-80" gap={8}>
  <Field label="Person" description="Shows the first five matches">
    <RemoteCombobox
      search={searchPeople}
      toOption={(person) => ({ label: person.name, value: person.id })}
      bind:selected={person}
      placeholder="Search people"
    />
  </Field>

  <Text>Selected: {person ? `${person.name} (${person.id})` : 'none'}</Text>
</Stack>
