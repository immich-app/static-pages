<script lang="ts">
  import { Field, Fieldset, Input, Switch } from '@immich/ui';

  let enabled = $state(true);
  let smartSearch = $state(false);
</script>

<div class="flex flex-col gap-4">
  <Field label="Machine learning">
    <Switch bind:checked={enabled} />
  </Field>

  <Fieldset label="Smart search" disabled={!enabled}>
    <Field label="Smart search enabled">
      <Switch bind:checked={smartSearch} />
    </Field>

    <Fieldset label="Duplicate detection" disabled={!smartSearch} class="ms-4">
      <Field label="Max distance" description="Lower finds fewer, closer duplicates">
        <Input placeholder="0.01" />
      </Field>
    </Fieldset>
  </Fieldset>
</div>
