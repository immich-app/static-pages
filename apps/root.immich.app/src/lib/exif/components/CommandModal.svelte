<script lang="ts">
  import { BasicModal, Code, CodeBlock, Link, Stack, Text } from '@immich/ui';
  import { bash, powershell, type LanguageType } from 'svelte-highlight/languages';
  import { Constants } from '#lib/exif/constants.js';

  type Props = {
    onClose: () => void;
  };

  const { onClose }: Props = $props();
</script>

{#snippet command(code: string, language: LanguageType<string>)}
  <div class="[&_code]:pe-12 [&_pre]:whitespace-pre-wrap">
    <CodeBlock {code} {language} />
  </div>
{/snippet}

<BasicModal title="How to get the JSON" size="medium" {onClose}>
  <Stack gap={4}>
    <Text>
      Install <Link href="https://exiftool.org/">ExifTool</Link> and run this command, with <Code>YOUR_FILE</Code> replaced
      by your photo, video or folder. It reads the same tags, in the same form, as the Immich server. Then paste the output
      or drop <Code>exif.json</Code> here.
    </Text>
    {@render command(Constants.ExifTool.Command, bash)}
    <Text size="small" color="muted">
      XMP sidecar: list it after the file, as in <Code>photo.jpg photo.jpg.xmp</Code>.
    </Text>
    <Text size="small" color="muted">
      Windows PowerShell: <Code>&gt;</Code> writes UTF-16, so write the file with <Code>Out-File</Code> instead.
    </Text>
    {@render command(Constants.ExifTool.PowerShellCommand, powershell)}
  </Stack>
</BasicModal>
