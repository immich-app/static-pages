<script lang="ts">
  import { ApiPage } from '#lib';

  type Props = {
    methods: string[];
  };

  const { methods }: Props = $props();
</script>

<a
  href={ApiPage.Authentication}
  class="rounded-lg bg-yellow-200 px-2 py-0.5 text-sm text-dark hover:underline dark:bg-yellow-900 dark:text-yellow-50"
  title="Endpoint accepts any of these authentication methods"
>
  Auth: {methods.join(', ')}
</a>
