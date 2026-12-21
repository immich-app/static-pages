<script lang="ts">
  import { Avatar, Field, RemoteCombobox, Stack } from '@immich/ui';
  import { searchPeople } from './people.js';
</script>

<Stack class="max-w-80">
  <Field label="Person">
    <RemoteCombobox
      search={searchPeople}
      toOption={(person) => ({ label: person.name, value: person.id })}
      placeholder="Search people"
    >
      {#snippet item(person)}
        <Avatar name={person.name} size="tiny" class="me-2 shrink-0" />
        <span class="truncate">{person.name}</span>
      {/snippet}
    </RemoteCombobox>
  </Field>
</Stack>
