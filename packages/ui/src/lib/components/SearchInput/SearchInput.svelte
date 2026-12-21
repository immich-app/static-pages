<script lang="ts">
  import Icon from '#lib/components/Icon/Icon.svelte';
  import IconButton from '#lib/components/IconButton/IconButton.svelte';
  import Input from '#lib/components/Input/Input.svelte';
  import LoadingSpinner from '#lib/components/LoadingSpinner/LoadingSpinner.svelte';
  import { t } from '#lib/services/translation.svelte.js';
  import type { SearchInputProps } from '#lib/types.js';
  import { mdiClose, mdiMagnify } from '@mdi/js';

  let {
    ref = $bindable(null),
    value = $bindable(''),
    translations,
    loading = false,
    debounce,
    onSearch,
    onReset,
    oninput,
    onkeydown,
    size,
    ...props
  }: SearchInputProps = $props();

  let timer: ReturnType<typeof setTimeout> | undefined;

  $effect(() => () => clearTimeout(timer));

  const search = (force: boolean) => {
    clearTimeout(timer);
    onSearch?.({ force });
  };

  const handleInput: SearchInputProps['oninput'] = (event) => {
    oninput?.(event);
    if (!debounce) {
      search(false);
      return;
    }

    clearTimeout(timer);
    timer = setTimeout(() => search(false), debounce);
  };

  const handleKeydown: SearchInputProps['onkeydown'] = (event) => {
    onkeydown?.(event);
    if (event.key === 'Enter') {
      search(true);
    }
  };

  const handleClear = () => {
    clearTimeout(timer);
    value = '';
    onReset?.();
    ref?.focus();
  };
</script>

<div role="search">
  <Input bind:ref bind:value {size} oninput={handleInput} onkeydown={handleKeydown} {...props}>
    {#snippet leadingIcon()}
      {#if loading}
        <div class="w-[60%]">
          <LoadingSpinner class="h-auto w-full" />
        </div>
      {:else}
        <Icon size="60%" icon={mdiMagnify} />
      {/if}
    {/snippet}
    {#snippet trailingIcon(disabled)}
      {#if value}
        <IconButton
          variant="ghost"
          shape="round"
          color="secondary"
          {size}
          class="me-1"
          icon={mdiClose}
          onclick={handleClear}
          {disabled}
          title={t('clear', translations)}
          aria-label={t('clear', translations)}
        />
      {/if}
    {/snippet}
  </Input>
</div>
