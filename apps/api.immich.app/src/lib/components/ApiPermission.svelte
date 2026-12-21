<script lang="ts">
  import { ApiPage } from '#lib';

  type Props = {
    value: string;
  };

  const { value }: Props = $props();
</script>

<a
  href={ApiPage.Permissions}
  class="rounded-lg bg-purple-200 px-2 py-0.5 text-sm text-dark hover:underline dark:bg-purple-900 dark:text-purple-50"
  title="Requires the {value} permission when using an API key"
>
  Permission: {value}
</a>
