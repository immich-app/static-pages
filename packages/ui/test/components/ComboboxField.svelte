<script lang="ts">
  import Combobox from '#lib/components/Combobox/Combobox.svelte';
  import Field from '#lib/components/Field/Field.svelte';
  import type { ComboboxOption } from '#lib/types.js';

  type Props = {
    label: string;
    options: ComboboxOption[];
    value?: string;
    filter?: (option: ComboboxOption, query: string) => boolean;
  };

  let { label, options, value = $bindable(), filter }: Props = $props();
</script>

<Field {label}>
  <Combobox bind:value {options} {filter} />
</Field>
<output>Value: {value ?? 'none'}</output>
<button type="button" onclick={() => (value = 'vue')}>Pick Vue</button>
