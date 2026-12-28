<script lang="ts">
  import ComponentExamples from '#lib/components/ComponentExamples.svelte';
  import ComponentPage from '#lib/components/ComponentPage.svelte';
  import BasicExample from './BasicExample.svelte';
  import basicExample from './BasicExample.svelte?raw';
  import ConfirmExample from './ConfirmExample.svelte';
  import confirmExample from './ConfirmExample.svelte?raw';
  import ResetToDefaultExample from './ResetToDefaultExample.svelte';
  import resetToDefaultExample from './ResetToDefaultExample.svelte?raw';
</script>

<ComponentPage name="Form" description="An inline form that tracks unsaved changes against a saved value">
  <ComponentExamples
    examples={[
      { title: 'Basic', code: basicExample, component: BasicExample },
      { title: 'Confirm before save', code: confirmExample, component: ConfirmExample },
      { title: 'Reset to default', code: resetToDefaultExample, component: ResetToDefaultExample },
    ]}
  />
</ComponentPage>
