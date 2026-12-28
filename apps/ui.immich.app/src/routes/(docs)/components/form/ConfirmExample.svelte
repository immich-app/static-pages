<script lang="ts">
  import { Field, Form, FormActions, FormState, modalManager, Switch } from '@immich/ui';

  let saved = $state({ password: true, oauth: false });

  const form = new FormState({
    value: () => saved,
    onSubmit: async (draft) => {
      if (!draft.password && !draft.oauth) {
        const confirmed = await modalManager.showDialog({ prompt: 'Nobody will be able to log in. Continue?' });
        if (!confirmed) {
          return;
        }
      }
      saved = draft;
    },
  });
</script>

<Form {form} class="flex flex-col gap-4">
  <Field label="Password login" name="password">
    <Switch bind:checked={form.draft.password} />
  </Field>
  <Field label="OAuth login" name="oauth">
    <Switch bind:checked={form.draft.oauth} />
  </Field>
  <FormActions />
</Form>
