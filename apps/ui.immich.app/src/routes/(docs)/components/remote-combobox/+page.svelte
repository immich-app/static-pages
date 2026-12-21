<script lang="ts">
  import ComponentExamples from '#lib/components/ComponentExamples.svelte';
  import ComponentFieldCard from '#lib/components/ComponentFieldCard.svelte';
  import ComponentLink from '#lib/components/ComponentLink.svelte';
  import ComponentPage from '#lib/components/ComponentPage.svelte';
  import { Markdown, Text } from '@immich/ui';
  import BasicExample from './BasicExample.svelte';
  import basicExample from './BasicExample.svelte?raw';
  import FailureExample from './FailureExample.svelte';
  import failureExample from './FailureExample.svelte?raw';
  import ItemExample from './ItemExample.svelte';
  import itemExample from './ItemExample.svelte?raw';
  import ShapeExample from './ShapeExample.svelte';
  import shapeExample from './ShapeExample.svelte?raw';
  import SizeExample from './SizeExample.svelte';
  import sizeExample from './SizeExample.svelte?raw';
</script>

<ComponentPage name="RemoteCombobox" description="A combobox that loads its options from a search function">
  <div class="flex flex-col gap-2">
    <ComponentFieldCard />
    <Markdown.Alert variant="tip">
      <Text>
        Use <ComponentLink name="RemoteCombobox" /> instead of <ComponentLink name="Combobox" /> when the options are too
        many to load at once. It waits for typing to stop, cancels the previous search and shows only the latest answer.
      </Text>
    </Markdown.Alert>
  </div>
  <ComponentExamples
    examples={[
      { title: 'Basic', code: basicExample, component: BasicExample },
      { title: 'Custom item', code: itemExample, component: ItemExample },
      { title: 'Failed search', code: failureExample, component: FailureExample },
      { title: 'Shapes', code: shapeExample, component: ShapeExample },
      { title: 'Sizes', code: sizeExample, component: SizeExample },
    ]}
  />
</ComponentPage>
