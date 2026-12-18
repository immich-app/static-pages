<script lang="ts">
  import { getDocsProviders, siteMetadata } from '#lib/constants.js';
  import {
    commandPaletteManager,
    CommandPaletteProvider,
    getSiteProviders,
    ScreencastOverlay,
    setSiteMetadata,
    toastManager,
    TooltipProvider,
  } from '@immich/ui';
  import '@immich/ui/theme/default.css';
  import '#lib/app.css';

  let { children } = $props();

  toastManager.setOptions({ class: 'top-[58px]' });

  setSiteMetadata(siteMetadata);
  commandPaletteManager.enable();
  commandPaletteManager.setTranslations({
    command_palette_prompt_default: 'Quickly find components, links, and commands',
  });
</script>

<CommandPaletteProvider providers={[...getDocsProviders(), ...getSiteProviders()]} />
<ScreencastOverlay />

<TooltipProvider>
  {@render children?.()}
</TooltipProvider>
