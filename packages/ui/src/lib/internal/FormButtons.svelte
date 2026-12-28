<script lang="ts">
  import Button from '#lib/components/Button/Button.svelte';
  import HStack from '#lib/components/Stack/HStack.svelte';
  import type { Color, Size } from '#lib/types.js';

  type Props = {
    formId?: string;
    size?: Size;
    fullWidth?: boolean;
    loading?: boolean;
    secondaryText: string;
    secondaryColor?: Color;
    secondaryType?: 'button' | 'reset';
    secondaryDisabled?: boolean;
    onSecondary?: () => void;
    submitText: string;
    submitColor?: Color;
    submitDisabled?: boolean;
  };

  const {
    formId,
    size,
    fullWidth = false,
    loading = false,
    secondaryText,
    secondaryColor = 'secondary',
    secondaryType = 'button',
    secondaryDisabled = false,
    onSecondary,
    submitText,
    submitColor = 'primary',
    submitDisabled = false,
  }: Props = $props();
</script>

<HStack {fullWidth} class={fullWidth ? undefined : 'w-auto'}>
  <Button
    shape="round"
    {size}
    {fullWidth}
    type={secondaryType}
    color={secondaryColor}
    form={formId}
    disabled={secondaryDisabled}
    onclick={() => onSecondary?.()}
  >
    {secondaryText}
  </Button>
  <Button
    shape="round"
    {size}
    {fullWidth}
    type="submit"
    color={submitColor}
    form={formId}
    disabled={submitDisabled}
    {loading}
  >
    {submitText}
  </Button>
</HStack>
