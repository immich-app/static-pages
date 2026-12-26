<script lang="ts">
  import { Field, Portal, Stack, Switch, Text } from '@immich/ui';

  let disabled = $state(true);
</script>

<Stack>
  <Field label="Disabled">
    <Switch bind:checked={disabled} />
  </Field>
  <div id="portal-disabled-example" class="rounded-lg border p-4">
    <Text fontWeight="bold">Target</Text>
  </div>
  <div class="rounded-lg border p-4">
    <Text fontWeight="bold">Inline</Text>
    <Portal to="#portal-disabled-example" {disabled}>
      <Text color="primary">Rendered {disabled ? 'inline' : 'inside the target'}</Text>
    </Portal>
  </div>
</Stack>
