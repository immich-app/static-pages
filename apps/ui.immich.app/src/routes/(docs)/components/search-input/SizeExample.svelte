<script lang="ts">
  import ComponentSizes from '#lib/components/ComponentSizes.svelte';
  import { Field, SearchInput, Stack } from '@immich/ui';
</script>

<Stack>
  <ComponentSizes>
    {#snippet child({ size, label })}
      <div>
        <Field {label} {size}>
          <SearchInput value="Beach" placeholder={label} loading />
        </Field>
      </div>
    {/snippet}
  </ComponentSizes>
</Stack>
