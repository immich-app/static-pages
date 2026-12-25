<script lang="ts" generics="T extends object">
  import { setFormContext } from '#lib/common/context.svelte.js';
  import type { FormState } from '#lib/components/Form/form-state.svelte.js';
  import type { Snippet } from 'svelte';
  import type { HTMLFormAttributes } from 'svelte/elements';

  type Props = {
    form: FormState<T>;
    children: Snippet;
  } & Omit<HTMLFormAttributes, 'onsubmit' | 'onreset'>;

  const { form, children, ...restProps }: Props = $props();

  setFormContext(() => form);

  const onsubmit = (event: SubmitEvent) => {
    event.preventDefault();
    void form.submit();
  };

  const onreset = (event: Event) => {
    event.preventDefault();
    form.reset();
  };
</script>

<form {onsubmit} {onreset} aria-busy={form.pending} {...restProps}>
  {@render children()}
</form>
