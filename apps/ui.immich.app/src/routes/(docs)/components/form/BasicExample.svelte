<script lang="ts">
  import { Field, Form, FormActions, FormState, Input, NumberInput, Switch, toastManager } from '@immich/ui';

  let saved = $state({ host: 'smtp.example.com', port: 587, enabled: true });

  const form = new FormState({
    value: () => saved,
    onSubmit: async (draft) => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      saved = draft;
      toastManager.success('Saved');
    },
  });
</script>

<Form {form} class="flex flex-col gap-4">
  <Field label="Enabled" name="enabled">
    <Switch bind:checked={form.draft.enabled} />
  </Field>
  <Field label="Host" name="host" disabled={!form.draft.enabled}>
    <Input bind:value={form.draft.host} />
  </Field>
  <Field label="Port" name="port" disabled={!form.draft.enabled}>
    <NumberInput bind:value={form.draft.port} />
  </Field>
  <FormActions />
</Form>
