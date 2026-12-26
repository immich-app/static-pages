<script lang="ts">
  import ComponentExamples from '#lib/components/ComponentExamples.svelte';
  import ComponentPage from '#lib/components/ComponentPage.svelte';
  import BasicExample from './BasicExample.svelte';
  import basicExample from './BasicExample.svelte?raw';
  import DisabledExample from './DisabledExample.svelte';
  import disabledExample from './DisabledExample.svelte?raw';
  import TargetExample from './TargetExample.svelte';
  import targetExample from './TargetExample.svelte?raw';
</script>

<ComponentPage name="Portal" description="Render content in a different part of the DOM">
  <ComponentExamples
    examples={[
      { title: 'Basic', code: basicExample, component: BasicExample },
      { title: 'Target', code: targetExample, component: TargetExample },
      { title: 'Disabled', code: disabledExample, component: DisabledExample },
    ]}
  />
</ComponentPage>
