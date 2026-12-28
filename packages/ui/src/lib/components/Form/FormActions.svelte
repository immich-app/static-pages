<script lang="ts">
  import { getFormContext } from '#lib/common/context.svelte.js';
  import FormButtons from '#lib/internal/FormButtons.svelte';
  import { t } from '#lib/services/translation.svelte.js';
  import type { Size, TranslationProps } from '#lib/types.js';
  import { cleanClass } from '#lib/utilities/internal.js';
  import type { Snippet } from 'svelte';

  type Props = {
    size?: Size;
    class?: string;
    children?: Snippet;
    translations?: TranslationProps<'save' | 'reset'>;
  };

  const { size = 'small', class: className, children, translations }: Props = $props();

  const getForm = getFormContext();
  const form = $derived(getForm());
  const idle = $derived(!form?.dirty || form.pending);
</script>

<div class={cleanClass('flex flex-wrap items-center justify-between gap-2', className)}>
  <div class="flex items-center gap-2">
    {@render children?.()}
  </div>
  <FormButtons
    {size}
    loading={form?.pending}
    secondaryType="reset"
    secondaryText={t('reset', translations)}
    secondaryDisabled={idle}
    submitText={t('save', translations)}
    submitDisabled={idle}
  />
</div>
