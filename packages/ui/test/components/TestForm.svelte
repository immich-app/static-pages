<script lang="ts">
  import Button from '#lib/components/Button/Button.svelte';
  import Field from '#lib/components/Field/Field.svelte';
  import Form from '#lib/components/Form/Form.svelte';
  import FormActions from '#lib/components/Form/FormActions.svelte';
  import { FormState } from '#lib/components/Form/form-state.svelte.js';
  import Input from '#lib/components/Input/Input.svelte';
  import Switch from '#lib/components/Switch/Switch.svelte';

  type Settings = { name: string; enabled: boolean; codecs: string[] };

  type Props = {
    saved: Settings;
    defaults?: Settings;
    onSubmit: (draft: Settings) => unknown;
  };

  const { saved, defaults, onSubmit }: Props = $props();

  const form = new FormState({ value: () => saved, onSubmit: (draft) => onSubmit(draft) });
</script>

<Form {form}>
  <Field label="Name" name="name">
    <Input bind:value={form.draft.name} />
  </Field>
  <Field label="Enabled" name="enabled">
    <Switch bind:checked={form.draft.enabled} />
  </Field>
  <Field label="Codecs" name="codecs" ignoreOrder>
    <Input bind:value={() => form.draft.codecs.join(','), (value) => (form.draft.codecs = value.split(','))} />
  </Field>
  <FormActions>
    {#if defaults}
      <Button variant="ghost" size="small" onclick={() => form.reset(defaults)}>Reset to default</Button>
    {/if}
  </FormActions>
</Form>
