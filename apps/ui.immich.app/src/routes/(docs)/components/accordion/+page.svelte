<script lang="ts">
  import ComponentExamples from '#lib/components/ComponentExamples.svelte';
  import ComponentPage from '#lib/components/ComponentPage.svelte';
  import BasicExample from './BasicExample.svelte';
  import basicExample from './BasicExample.svelte?raw';
  import CustomClassExample from './CustomClassExample.svelte';
  import customClassExample from './CustomClassExample.svelte?raw';
  import DisabledExample from './DisabledExample.svelte';
  import disabledExample from './DisabledExample.svelte?raw';
  import IconExample from './IconExample.svelte';
  import iconExample from './IconExample.svelte?raw';
  import NestedExample from './NestedExample.svelte';
  import nestedExample from './NestedExample.svelte?raw';
  import SingleExample from './SingleExample.svelte';
  import singleExample from './SingleExample.svelte?raw';
</script>

<ComponentPage name="Accordion" description="Sections that expand and collapse to show their content">
  <ComponentExamples
    examples={[
      { title: 'Basic', code: basicExample, component: BasicExample },
      { title: 'Single', code: singleExample, component: SingleExample },
      { title: 'Icon', code: iconExample, component: IconExample },
      { title: 'Disabled', code: disabledExample, component: DisabledExample },
      { title: 'Nested', code: nestedExample, component: NestedExample },
      { title: 'Custom class', code: customClassExample, component: CustomClassExample },
    ]}
  />
</ComponentPage>
