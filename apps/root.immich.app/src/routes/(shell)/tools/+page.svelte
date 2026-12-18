<script lang="ts">
  import { Constants } from '#lib/exif/constants.js';
  import { siteMetadata } from '#lib';
  import PageContent from '#lib/components/PageContent.svelte';
  import { Routes } from '#lib/route.js';
  import { Card, CardBody, Heading, Icon, SiteMetadata, Stack, Text } from '@immich/ui';
  import { mdiDocker, mdiImageSearchOutline } from '@mdi/js';

  const pageMetadata = {
    title: 'Tools',
    description: 'Free tools for setting up Immich and understanding your photos.',
  };

  const tools = [
    {
      title: Constants.Tool.Name,
      description: 'See how Immich reads the date, time and time zone of a photo or video.',
      href: Routes.datetimeAnalyzer(),
      icon: mdiImageSearchOutline,
    },
    {
      title: 'Docker Compose Builder',
      description: 'Build a custom docker-compose.yml file for Immich.',
      href: Routes.dockerComposeBuilder(),
      icon: mdiDocker,
    },
  ];
</script>

<SiteMetadata site={siteMetadata} page={pageMetadata} />

<PageContent>
  <Stack class="text-center" gap={4}>
    <Heading size="title" tag="h1">{pageMetadata.title}</Heading>
    <Text>{pageMetadata.description}</Text>
  </Stack>

  <div class="mx-auto mt-8 grid w-full max-w-(--breakpoint-lg) grid-cols-1 gap-4 md:grid-cols-2">
    {#each tools as { title, description, href, icon } (href)}
      <a {href} class="group rounded-2xl">
        <Card class="h-full group-hover:border-primary">
          <CardBody>
            <div class="flex items-start gap-4">
              <Icon {icon} size="2rem" class="shrink-0 text-primary" />
              <div class="flex flex-col gap-1">
                <Heading size="small" tag="h2">{title}</Heading>
                <Text color="muted">{description}</Text>
              </div>
            </div>
          </CardBody>
        </Card>
      </a>
    {/each}
  </div>
</PageContent>
