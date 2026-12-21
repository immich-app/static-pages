<script lang="ts">
  import { Field, RemoteCombobox, Stack } from '@immich/ui';

  const search = () => Promise.reject(new Error('Offline'));
</script>

<Stack class="max-w-80">
  <Field label="Person">
    <RemoteCombobox
      {search}
      toOption={(name: string) => ({ label: name, value: name })}
      translations={{ search_failed: 'Unable to load people' }}
      placeholder="Search people"
    />
  </Field>
</Stack>
