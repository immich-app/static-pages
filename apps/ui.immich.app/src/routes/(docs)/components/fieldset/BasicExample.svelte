<script lang="ts">
  import { Field, Fieldset, Input, Switch } from '@immich/ui';

  let enabled = $state(false);
</script>

<div class="flex flex-col gap-4">
  <Field label="Enable notifications">
    <Switch bind:checked={enabled} />
  </Field>

  <Fieldset label="Email" description="Used for every notification" disabled={!enabled}>
    <Field label="Host">
      <Input placeholder="smtp.example.com" />
    </Field>
    <Field label="Port">
      <Input placeholder="587" />
    </Field>
  </Fieldset>
</div>
