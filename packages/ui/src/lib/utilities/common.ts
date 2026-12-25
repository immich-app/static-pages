import { goto } from '$app/navigation';
import {
  MenuItemType,
  type ActionItem,
  type GithubLinkProps,
  type GithubLinkType,
  type IfLike,
  type MenuItem,
  type MenuItems,
} from '#lib/types.js';
import type { DateTime } from 'luxon';

export type QueryValue = number | string;
export const asQueryString = (
  params?: Record<string, QueryValue | undefined>,
  options?: { skipEmptyStrings?: boolean; skipNullValues?: boolean },
) => {
  const { skipEmptyStrings = true, skipNullValues = true } = options ?? {};
  const items = Object.entries(params ?? {})
    .filter((item): item is [string, QueryValue] => {
      const value = item[1];

      if (value === undefined) {
        return false;
      }

      if (skipNullValues && value === null) {
        return false;
      }

      return !(skipEmptyStrings && value === '');
    })
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`);

  return items.length === 0 ? '' : `?${items.join('&')}`;
};

const urlTypes: Record<GithubLinkType, string> = {
  issue: 'issues',
  pr: 'pull',
  discussion: 'discussions',
};

const getText = (org: string, repo?: string, number?: number) => {
  if (org === 'immich-app' && repo === 'immich') {
    return `#${number}`;
  }

  if (org === 'immich-app' || org === repo) {
    return `${repo}/#${number}`;
  }

  return `${org}/${repo}#${number}`;
};

export const asGithubLink = (options: number | GithubLinkProps) => {
  if (typeof options === 'number') {
    options = { number: options };
  }
  const { org = 'immich-app', repo = 'immich', number, type = 'pr' } = options ?? {};

  return { href: `https://github.com/${org}/${repo}/${urlTypes[type]}/${number}`, text: getText(org, repo, number) };
};

const getGithubLinkType = (segment: string) =>
  (Object.entries(urlTypes) as Array<[GithubLinkType, string]>).find(([, value]) => value === segment)?.[0];

const GITHUB_URL_REGEX = new RegExp(
  String.raw`^https?://(?:www\.)?github\.com/(?<org>[\w.-]+)/(?<repo>[\w.-]+)/(?<segment>${Object.values(urlTypes).join('|')})/(?<number>\d+)/?$`,
  'i',
);

export const parseGithubLink = (href: string) => {
  const groups = GITHUB_URL_REGEX.exec(href)?.groups;
  if (!groups) {
    return;
  }

  const { org, repo, segment, number } = groups;

  return { org, repo, number: Number(number), type: getGithubLinkType(segment.toLowerCase()) };
};

const getImmichApp = (host: string | undefined) => {
  if (!host || !host.endsWith('immich.app')) {
    return false;
  }

  if (host === 'immich.app' || host.startsWith('pr-')) {
    return 'root';
  }

  return host.split('.', 1)[0];
};

export const navigateTo = async (url: string) => {
  const resolvedUrl = resolveUrl(url);
  const external = isExternalLink(resolvedUrl);

  if (external) {
    window.open(resolvedUrl, '_blank', 'noreferrer');
  } else {
    await goto(resolvedUrl);
  }
};

export const resolveUrl = (url: string, currentHostname?: string) => {
  if (!isExternalLink(url)) {
    return url;
  }

  try {
    const target = new URL(url);
    const targetApp = getImmichApp(target.hostname);
    const currentApp = getImmichApp(currentHostname ?? globalThis.location?.hostname ?? 'ui.immich.app');
    return targetApp && targetApp === currentApp ? target.pathname + target.search + target.hash : target.href;
  } catch {
    return url;
  }
};

export const isExternalLink = (href: string): boolean => {
  try {
    const current = new URL(location.href);
    const target = new URL(href, current);

    return target.origin !== current.origin;
  } catch {
    return false;
  }
};

export type Metadata = {
  title: string;
  description: string;
  imageUrl?: string;
};

export type SiteMetadataOptions = Metadata & {
  separator?: string;
};

export type ArticleMetadata = {
  publishedTime: DateTime;
  modifiedTime?: DateTime;
  expirationTime?: DateTime;
  authors?: string[];
  section?: string;
  tags?: string[];
};

export const isMenuItemType = (item: MenuItem): item is MenuItemType => {
  return item === MenuItemType.Divider;
};

export const resolveMetadata = (site: SiteMetadataOptions, page?: Metadata, article?: ArticleMetadata) => {
  const title = page ? [page.title, site.title].join(site.separator ?? ' | ') : site.title;
  const description = page?.description ?? site.description;
  const imageUrl = page?.imageUrl ?? site?.imageUrl;
  const siteName = page ? `${site.title} — ${site.description}` : site.title;
  const type = article ? 'article' : 'website';

  return {
    type,
    siteName,
    title,
    description,
    imageUrl,
    article: article
      ? {
          publishedTime: article.publishedTime.toISO(),
          modifiedTime: article.modifiedTime?.toISO(),
          expirationTime: article.expirationTime?.toISO(),
          authors: article.authors,
          section: article.section,
          tags: article.tags,
        }
      : undefined,
  };
};

export const asText = (...items: unknown[]) => {
  return items
    .filter((item) => item !== undefined && item !== null)
    .map(String)
    .join('|')
    .toLowerCase();
};

export const isEnabled = ({ $if }: IfLike) => {
  if (!$if) {
    return true;
  }

  return !!$if();
};

export const getVisibleMenuItems = (items: MenuItems = []) => {
  const results: Array<ActionItem | MenuItemType> = [];
  for (const item of items) {
    if (!item || (!isMenuItemType(item) && !isEnabled(item))) {
      continue;
    }

    const previous = results.at(-1);
    if (isMenuItemType(item) && (previous === undefined || isMenuItemType(previous))) {
      continue;
    }

    results.push(item);
  }

  const last = results.at(-1);
  return last !== undefined && isMenuItemType(last) ? results.slice(0, -1) : results;
};
