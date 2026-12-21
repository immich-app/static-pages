<script lang="ts">
  import ComponentSizes from '#lib/components/ComponentSizes.svelte';
  import { Field, AsyncCombobox, Stack } from '@immich/ui';
  import { searchPeople } from './people.js';
</script>

<Stack class="max-w-80">
  <ComponentSizes>
    {#snippet child({ size, label })}
      <Field {label} {size}>
        <AsyncCombobox
          search={searchPeople}
          toOption={(person) => ({ label: person.name, value: person.id })}
          placeholder={label}
        />
      </Field>
    {/snippet}
  </ComponentSizes>
</Stack>
