<script lang="ts">
  import { Field, AsyncCombobox, Stack } from '@immich/ui';

  const search = () => Promise.reject(new Error('Offline'));
</script>

<Stack class="max-w-80">
  <Field label="Person">
    <AsyncCombobox
      {search}
      toOption={(name: string) => ({ label: name, value: name })}
      translations={{ search_failed: 'Unable to load people' }}
      placeholder="Search people"
    />
  </Field>
</Stack>
