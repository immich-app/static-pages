<script lang="ts">
  import ComponentExamples from '#lib/components/ComponentExamples.svelte';
  import ComponentPage from '#lib/components/ComponentPage.svelte';
  import { Code, Markdown, Text } from '@immich/ui';
  import BasicExample from './BasicExample.svelte';
  import basicExample from './BasicExample.svelte?raw';
  import FooterExample from './FooterExample.svelte';
  import footerExample from './FooterExample.svelte?raw';
  import SubPanelExample from './SubPanelExample.svelte';
  import subPanelExample from './SubPanelExample.svelte?raw';
</script>

<ComponentPage name="SidePanel" description="A non-modal panel docked at the inline end, beside the page content">
  <Markdown.Alert variant="tip">
    <Text>
      Below the <Code>sm</Code> breakpoint a top-level panel covers the whole page. Add <Code>max-sm:relative</Code> to keep
      it docked.
    </Text>
  </Markdown.Alert>
  <ComponentExamples
    examples={[
      { title: 'Basic', code: basicExample, component: BasicExample },
      { title: 'Footer', code: footerExample, component: FooterExample },
      { title: 'Sub-panel', code: subPanelExample, component: SubPanelExample },
    ]}
  />
</ComponentPage>
