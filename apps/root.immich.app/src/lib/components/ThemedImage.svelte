<script lang="ts">
  import type { HTMLImgAttributes } from 'svelte/elements';

  type Props = Omit<HTMLImgAttributes, 'src'> & {
    light: string;
    dark: string;
  };

  const { light, dark, class: className, ...rest }: Props = $props();
</script>

<img src={light} class={['dark:hidden', className]} {...rest} />
<img src={dark} class={['hidden dark:block', className]} {...rest} />
