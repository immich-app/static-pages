<script lang="ts">
  import Code from '#lib/components/Code/Code.svelte';
  import CodeBlock from '#lib/components/CodeBlock/CodeBlock.svelte';
  import { loadLanguage } from '#lib/components/Markdown/languages.js';
  import type { LanguageType } from 'svelte-highlight/languages';
  import plaintext from 'svelte-highlight/languages/plaintext';

  type Props = {
    code: string;
    multiline?: boolean;
    lang?: string;
  };

  const { code, lang, multiline }: Props = $props();

  let language = $state<LanguageType<string>>(plaintext);

  const highlight = async (name: string, isCurrent: () => boolean) => {
    try {
      const loaded = await loadLanguage(name);
      if (loaded && isCurrent()) {
        language = loaded;
      }
    } catch (error) {
      console.error(`Failed to load the ${name} language`, error);
    }
  };

  $effect(() => {
    language = plaintext;
    if (!lang || !multiline) {
      return;
    }

    let isCurrent = true;
    void highlight(lang, () => isCurrent);

    return () => {
      isCurrent = false;
    };
  });
</script>

{#if multiline}
  <div>
    <CodeBlock {code} {language} />
  </div>
{:else}
  <Code class="text-[0.75em]">{code}</Code>
{/if}
