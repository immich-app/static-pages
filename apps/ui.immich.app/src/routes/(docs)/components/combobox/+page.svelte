<script lang="ts">
  import ComponentExamples from '#lib/components/ComponentExamples.svelte';
  import ComponentFieldCard from '#lib/components/ComponentFieldCard.svelte';
  import ComponentLink from '#lib/components/ComponentLink.svelte';
  import ComponentPage from '#lib/components/ComponentPage.svelte';
  import { Markdown, Text } from '@immich/ui';
  import BasicExample from './BasicExample.svelte';
  import basicExample from './BasicExample.svelte?raw';
  import FilterExample from './FilterExample.svelte';
  import filterExample from './FilterExample.svelte?raw';
  import ShapeExample from './ShapeExample.svelte';
  import shapeExample from './ShapeExample.svelte?raw';
  import SizeExample from './SizeExample.svelte';
  import sizeExample from './SizeExample.svelte?raw';
</script>

<ComponentPage name="Combobox" description="A text input that filters a list of options to pick one from">
  <div class="flex flex-col gap-2">
    <ComponentFieldCard />
    <Markdown.Alert variant="tip">
      <Text>
        Use <ComponentLink name="Combobox" /> instead of <ComponentLink name="Select" /> when the list is long enough that
        typing to find an option is faster than scrolling.
      </Text>
    </Markdown.Alert>
  </div>
  <ComponentExamples
    examples={[
      { title: 'Basic', code: basicExample, component: BasicExample },
      { title: 'Custom filter', code: filterExample, component: FilterExample },
      { title: 'Shapes', code: shapeExample, component: ShapeExample },
      { title: 'Sizes', code: sizeExample, component: SizeExample },
    ]}
  />
</ComponentPage>
