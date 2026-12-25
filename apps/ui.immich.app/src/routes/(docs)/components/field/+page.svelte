<script lang="ts">
  import ComponentExamples from '#lib/components/ComponentExamples.svelte';
  import ComponentPage from '#lib/components/ComponentPage.svelte';
  import BasicExample from './BasicExample.svelte';
  import basicExample from './BasicExample.svelte?raw';
  import DescriptionExample from './DescriptionExample.svelte';
  import descriptionExample from './DescriptionExample.svelte?raw';
  import ColorExample from './ColorExample.svelte';
  import colorExample from './ColorExample.svelte?raw';
  import SizeExample from './SizeExample.svelte';
  import sizeExample from './SizeExample.svelte?raw';
</script>

<ComponentPage name="Field" description="A metadata component for tracking common form field information">
  <ComponentExamples
    examples={[
      { title: 'Basic', code: basicExample, component: BasicExample },
      { title: 'Description, error and unsaved change', code: descriptionExample, component: DescriptionExample },
      { title: 'Color', code: colorExample, component: ColorExample },
      { title: 'Size', code: sizeExample, component: SizeExample },
    ]}
  />
</ComponentPage>
