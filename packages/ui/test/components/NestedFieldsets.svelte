<script lang="ts">
  import Field from '#lib/components/Field/Field.svelte';
  import Fieldset from '#lib/components/Fieldset/Fieldset.svelte';
  import Input from '#lib/components/Input/Input.svelte';
  import Switch from '#lib/components/Switch/Switch.svelte';

  type Props = {
    enabled: boolean;
    clipEnabled: boolean;
  };

  let { enabled = $bindable(), clipEnabled = $bindable() }: Props = $props();
</script>

<Field label="Machine learning">
  <Switch bind:checked={enabled} />
</Field>

<Fieldset label="Smart search" description="Search by content" disabled={!enabled}>
  <Field label="Smart search enabled">
    <Switch bind:checked={clipEnabled} />
  </Field>

  <Fieldset label="Duplicates" disabled={!clipEnabled}>
    <Field label="Max distance">
      <Input />
    </Field>
    <input aria-label="Native input" />
  </Fieldset>
</Fieldset>
