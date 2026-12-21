import type { SiteMetadataOptions } from '#lib/utilities/common.js';
import { withPrefix } from '#lib/utilities/internal.js';
import { getContext, setContext } from 'svelte';

const siteMetadataKey = Symbol(withPrefix('site-metadata'));

export const setSiteMetadata = (site: SiteMetadataOptions) => setContext(siteMetadataKey, site);

export const getSiteMetadata = () => getContext<SiteMetadataOptions | undefined>(siteMetadataKey);

export const newSiteMetadataContext = (site: SiteMetadataOptions) => new Map([[siteMetadataKey, site]]);
