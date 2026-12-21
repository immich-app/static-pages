<script lang="ts" generics="T extends string">
  import InternalCombobox from '#lib/internal/Combobox.svelte';
  import type { ComboboxOption, ComboboxProps } from '#lib/types.js';

  const matchesLabel = (option: ComboboxOption, query: string) =>
    option.label.toLowerCase().includes(query.toLowerCase());

  let { options, value = $bindable(), filter = matchesLabel, ...restProps }: ComboboxProps<T> = $props();

  let query = $state('');
  const filteredOptions = $derived(query ? options.filter((option) => filter(option, query)) : options);
  const selectedLabel = $derived(options.find((option) => option.value === value)?.label ?? '');

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      query = '';
    }
  };
</script>

<InternalCombobox
  bind:value
  options={filteredOptions}
  {selectedLabel}
  onSearch={(text) => (query = text)}
  onOpenChange={handleOpenChange}
  {...restProps}
/>
