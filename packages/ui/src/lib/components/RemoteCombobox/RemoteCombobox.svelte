<script lang="ts" generics="T">
  import InternalCombobox from '#lib/internal/Combobox.svelte';
  import type { ComboboxOption, RemoteComboboxProps } from '#lib/types.js';
  import { onDestroy } from 'svelte';

  let {
    search,
    toOption,
    selected = $bindable(),
    onChange,
    delay = 250,
    item,
    ...restProps
  }: RemoteComboboxProps<T> = $props();

  let items = $state.raw<T[]>([]);
  let status = $state<'loading' | 'error'>();
  let query = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  let controller: AbortController | undefined;

  const entries = $derived(items.map((item) => ({ item, option: toOption(item) })));
  const options = $derived(entries.map(({ option }) => option));
  const selectedOption = $derived(selected === undefined ? undefined : toOption(selected));

  const findItem = (value: string | undefined) => entries.find(({ option }) => option.value === value)?.item;

  const getValue = () => selectedOption?.value;

  const setValue = (value: string | undefined) => {
    selected = findItem(value);
    onChange?.(selected);
  };

  const handleSearch = (text: string) => {
    query = text;
    schedule(delay);
  };

  const handleOpenChange = (open: boolean) => {
    if (open) {
      schedule(0);
      return;
    }

    cancel();
    query = '';
    status = undefined;
  };

  const schedule = (wait: number) => {
    cancel();
    status = 'loading';
    timer = setTimeout(() => void load(query), wait);
  };

  const cancel = () => {
    clearTimeout(timer);
    controller?.abort();
  };

  const load = async (query: string) => {
    const { signal } = (controller = new AbortController());

    try {
      const results = await search(query, { signal });
      if (!signal.aborted) {
        items = results;
        status = undefined;
      }
    } catch {
      if (!signal.aborted) {
        items = [];
        status = 'error';
      }
    }
  };

  onDestroy(cancel);
</script>

{#snippet optionItem(option: ComboboxOption)}
  {@const found = findItem(option.value)}
  {#if item && found !== undefined}
    {@render item(found)}
  {/if}
{/snippet}

<InternalCombobox
  bind:value={getValue, setValue}
  {options}
  {status}
  selectedLabel={selectedOption?.label ?? ''}
  item={item ? optionItem : undefined}
  onSearch={handleSearch}
  onOpenChange={handleOpenChange}
  {...restProps}
/>
