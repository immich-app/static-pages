<script lang="ts">
  import ComponentExamples from '#lib/components/ComponentExamples.svelte';
  import ComponentPage from '#lib/components/ComponentPage.svelte';
  import ActionExample from './ActionExample.svelte';
  import actionExample from './ActionExample.svelte?raw';
  import BasicExample from './BasicExample.svelte';
  import basicExample from './BasicExample.svelte?raw';
  import CustomClassExample from './CustomClassExample.svelte';
  import customClassExample from './CustomClassExample.svelte?raw';
  import FullWidthExample from './FullWidthExample.svelte';
  import fullWidthExample from './FullWidthExample.svelte?raw';
  import ImageExample from './ImageExample.svelte';
  import imageExample from './ImageExample.svelte?raw';
  import ImageSnippetExample from './ImageSnippetExample.svelte';
  import imageSnippetExample from './ImageSnippetExample.svelte?raw';
  import SizeExample from './SizeExample.svelte';
  import sizeExample from './SizeExample.svelte?raw';
</script>

<ComponentPage name="EmptyState" description="A placeholder shown when there is nothing to display yet">
  <ComponentExamples
    examples={[
      { title: 'Basic', code: basicExample, component: BasicExample },
      { title: 'Image', code: imageExample, component: ImageExample },
      { title: 'Image snippet', code: imageSnippetExample, component: ImageSnippetExample },
      { title: 'Action', code: actionExample, component: ActionExample },
      { title: 'Size', code: sizeExample, component: SizeExample },
      { title: 'Full width', code: fullWidthExample, component: FullWidthExample },
      { title: 'Custom class', code: customClassExample, component: CustomClassExample },
    ]}
  />
</ComponentPage>
