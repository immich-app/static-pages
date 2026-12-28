<script lang="ts">
  import ComponentExamples from '#lib/components/ComponentExamples.svelte';
  import ComponentPage from '#lib/components/ComponentPage.svelte';
  import BasicExample from './BasicExample.svelte';
  import basicExample from './BasicExample.svelte?raw';
  import NestedExample from './NestedExample.svelte';
  import nestedExample from './NestedExample.svelte?raw';
</script>

<ComponentPage name="Fieldset" description="A titled group of fields that disables them all at once">
  <ComponentExamples
    examples={[
      { title: 'Basic', code: basicExample, component: BasicExample },
      { title: 'Nested', code: nestedExample, component: NestedExample },
    ]}
  />
</ComponentPage>
