<script lang="ts">
  import ComponentExamples from '#lib/components/ComponentExamples.svelte';
  import ComponentFieldCard from '#lib/components/ComponentFieldCard.svelte';
  import ComponentPage from '#lib/components/ComponentPage.svelte';
  import BasicExample from './BasicExample.svelte';
  import basicExample from './BasicExample.svelte?raw';
  import DebounceExample from './DebounceExample.svelte';
  import debounceExample from './DebounceExample.svelte?raw';
  import LoadingExample from './LoadingExample.svelte';
  import loadingExample from './LoadingExample.svelte?raw';
  import ShapeExample from './ShapeExample.svelte';
  import shapeExample from './ShapeExample.svelte?raw';
  import SizeExample from './SizeExample.svelte';
  import sizeExample from './SizeExample.svelte?raw';
</script>

<ComponentPage name="SearchInput" description="Search as the user types or on Enter">
  <ComponentFieldCard />
  <ComponentExamples
    examples={[
      { title: 'Basic', code: basicExample, component: BasicExample },
      { title: 'Debounce', code: debounceExample, component: DebounceExample },
      { title: 'Loading', code: loadingExample, component: LoadingExample },
      { title: 'Shapes', code: shapeExample, component: ShapeExample },
      { title: 'Sizes', code: sizeExample, component: SizeExample },
    ]}
  />
</ComponentPage>
