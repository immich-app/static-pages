<script lang="ts">
  import Field from '#lib/components/Field/Field.svelte';
  import Select from '#lib/components/Select/Select.svelte';

  type Props = {
    label: string;
    options: string[];
  };

  const { label, options }: Props = $props();

  let value = $state<string>();
</script>

<Field {label}>
  <Select bind:value {options} />
</Field>
