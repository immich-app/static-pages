import { getPageProvider } from '#lib';
import { getAuthMethods, getParamColumns, getSearchProvider, parseSpec } from '#lib/services/open-api.js';
import type { HistoryItem, OpenAPIObject } from '#lib/services/open-api.d.js';
import type { ActionItem } from '@immich/ui';
import { describe, expect, it } from 'vitest';

const specStub = {
  openapi: '3.0.0',
  info: { title: 'Immich', version: '1.0.0' },
  tags: [{ name: 'Albums' }, { name: 'Assets' }],
  paths: {
    '/albums': {
      get: { operationId: 'getAllAlbums', summary: 'List all albums', tags: ['Albums'], responses: {} },
      post: { operationId: 'createAlbum', summary: 'Create an album', tags: ['Albums'], responses: {} },
    },
    '/assets/{id}': {
      get: { operationId: 'getAssetInfo', summary: 'Retrieve an asset', tags: ['Assets'], responses: {} },
      delete: { operationId: 'deleteAsset', summary: 'Delete an asset', tags: ['Assets'], responses: {} },
    },
  },
} as unknown as OpenAPIObject;

const search = async (query: string) => {
  const items = await getSearchProvider(parseSpec(specStub)).onSearch(query);
  return items.map(({ title }) => title);
};

const href = (item: ActionItem) => ('href' in item ? item.href : undefined);

describe('getSearchProvider', () => {
  it('matches an endpoint by method and route', async () => {
    const [first] = await search('POST /albums');

    expect(first).toBe('createAlbum | POST /albums');
  });

  it('matches an endpoint by route alone', async () => {
    await expect(search('/assets/{id}')).resolves.toEqual(
      expect.arrayContaining(['getAssetInfo | GET /assets/{id}', 'deleteAsset | DELETE /assets/{id}']),
    );
  });

  it('matches an endpoint by summary', async () => {
    const [first] = await search('Retrieve an asset');

    expect(first).toBe('getAssetInfo | GET /assets/{id}');
  });

  it('shows the method and route in an endpoint title', async () => {
    const items = await getSearchProvider(parseSpec(specStub)).onSearch('createAlbum');
    const item = items.find(({ title }) => title === 'createAlbum | POST /albums');

    expect(item?.tags).toEqual(['Endpoint', 'Albums']);
    expect(item && href(item)).toBe('/endpoints/albums/createAlbum');
  });
});

describe('getPageProvider', () => {
  it.each([
    ['Introduction', '/introduction'],
    ['Getting started', '/getting-started'],
    ['Authentication', '/authentication'],
    ['Permissions', '/permissions'],
    ['SDK', '/sdk'],
  ])('finds the %s guide', async (title, path) => {
    const items = await getPageProvider().onSearch(title);

    expect(items[0]).toMatchObject({ title, href: path });
  });
});

describe('getAuthMethods', () => {
  const getEndpoint = (operation: object) => {
    const { getById } = parseSpec({
      ...specStub,
      paths: {
        '/albums/{id}': { get: { operationId: 'getAlbumInfo', tags: ['Albums'], responses: {}, ...operation } },
      },
    } as unknown as OpenAPIObject);
    return getById('getAlbumInfo')!;
  };

  const sessionAndApiKey = [{ bearer: [] }, { cookie: [] }, { api_key: [] }];

  it('lists API key and session for a regular endpoint', () => {
    expect(getAuthMethods(getEndpoint({ security: sessionAndApiKey }))).toEqual(['API key', 'Session']);
  });

  it('adds shared link when the endpoint takes a shared link key', () => {
    const parameters = [{ name: 'key', in: 'query', required: false, schema: { type: 'string' } }];

    expect(getAuthMethods(getEndpoint({ security: sessionAndApiKey, parameters }))).toEqual([
      'API key',
      'Session',
      'Shared link',
    ]);
  });

  it('lists nothing for a public endpoint', () => {
    expect(getAuthMethods(getEndpoint({ security: [] }))).toEqual([]);
  });
});

describe('getParamColumns', () => {
  it('hides status and description when every row is empty', () => {
    expect(getParamColumns([{ name: 'id' }, { name: 'key' }])).toEqual({ status: false, description: false });
  });

  it('shows status when any row has a state', () => {
    expect(getParamColumns([{ name: 'id' }, { name: 'key', state: 'Beta' }])).toEqual({
      status: true,
      description: false,
    });
  });

  it('shows status when any row has history', () => {
    const history: HistoryItem[] = [{ version: 'v1', state: 'Added' }];

    expect(getParamColumns([{ name: 'id', history }]).status).toBe(true);
  });

  it('shows description when any row has one', () => {
    expect(getParamColumns([{ name: 'id' }, { name: 'key', description: 'Shared link key' }]).description).toBe(true);
  });
});
