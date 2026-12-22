<script lang="ts">
  import ComponentExamples from '#lib/components/ComponentExamples.svelte';
  import ComponentLink from '#lib/components/ComponentLink.svelte';
  import ComponentPage from '#lib/components/ComponentPage.svelte';
  import { Markdown, Text } from '@immich/ui';
  import BasicExample from './BasicExample.svelte';
  import basicExample from './BasicExample.svelte?raw';
  import LoadingExample from './LoadingExample.svelte';
  import loadingExample from './LoadingExample.svelte?raw';
  import ShapeExample from './ShapeExample.svelte';
  import shapeExample from './ShapeExample.svelte?raw';
  import SizeExample from './SizeExample.svelte';
  import sizeExample from './SizeExample.svelte?raw';
</script>

<ComponentPage name="Skeleton" description="A placeholder that holds the shape of content while it loads">
  <Markdown.Alert variant="tip">
    <Text>
      Skeletons are hidden from assistive tech and stop pulsing when reduced motion is preferred. Mark the region that
      is loading with <code>aria-busy</code>. See <ComponentLink name="LoadingSpinner" /> when the shape of the content is
      unknown.
    </Text>
  </Markdown.Alert>
  <ComponentExamples
    examples={[
      { title: 'Basic', code: basicExample, component: BasicExample },
      { title: 'Size', code: sizeExample, component: SizeExample },
      { title: 'Shape', code: shapeExample, component: ShapeExample },
      { title: 'Loading', code: loadingExample, component: LoadingExample },
    ]}
  />
</ComponentPage>
