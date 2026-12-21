<script lang="ts">
  import { Field, RemoteCombobox, Stack, type Shape } from '@immich/ui';
  import { searchPeople } from './people.js';

  const shapes: { label: string; shape: Shape }[] = [
    { label: 'Round', shape: 'round' },
    { label: 'Semi-Round', shape: 'semi-round' },
    { label: 'Rectangle', shape: 'rectangle' },
  ];
</script>

<Stack class="max-w-80">
  {#each shapes as { label, shape } (shape)}
    <Field {label}>
      <RemoteCombobox
        search={searchPeople}
        toOption={(person) => ({ label: person.name, value: person.id })}
        {shape}
        placeholder={label}
      />
    </Field>
  {/each}
</Stack>
