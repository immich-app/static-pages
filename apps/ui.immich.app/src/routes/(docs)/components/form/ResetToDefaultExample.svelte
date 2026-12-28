<script lang="ts">
  import { Button, Field, Form, FormActions, FormState, Input, NumberInput } from '@immich/ui';

  const defaults = { days: 30, label: 'Trash' };
  let saved = $state({ days: 7, label: 'Bin' });

  const form = new FormState({ value: () => saved, onSubmit: (draft) => (saved = draft) });
</script>

<Form {form} class="flex flex-col gap-4">
  <Field label="Days to keep" name="days">
    <NumberInput bind:value={form.draft.days} />
  </Field>
  <Field label="Label" name="label">
    <Input bind:value={form.draft.label} />
  </Field>
  <FormActions>
    <Button variant="ghost" shape="round" size="small" onclick={() => form.reset(defaults)}>Reset to default</Button>
  </FormActions>
</Form>
