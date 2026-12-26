<script lang="ts">
  import ComponentExamples from '#lib/components/ComponentExamples.svelte';
  import ComponentPage from '#lib/components/ComponentPage.svelte';
  import ActionsExample from './ActionsExample.svelte';
  import actionsExample from './ActionsExample.svelte?raw';
  import BasicExample from './BasicExample.svelte';
  import basicExample from './BasicExample.svelte?raw';
  import ModalExample from './ModalExample.svelte';
  import modalExample from './ModalExample.svelte?raw';
  import PointerExample from './PointerExample.svelte';
  import pointerExample from './PointerExample.svelte?raw';
</script>

<ComponentPage name="ContextMenu" description="A component for displaying context menus">
  <ComponentExamples
    examples={[
      { title: 'Basic', code: basicExample, component: BasicExample },
      { title: 'Actions', code: actionsExample, component: ActionsExample },
      { title: 'At the pointer', code: pointerExample, component: PointerExample },
      { title: 'Modal', code: modalExample, component: ModalExample },
    ]}
  />
</ComponentPage>
