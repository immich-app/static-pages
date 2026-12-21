import { getEndpointMetadata, getModelMetadata, getTagMetadata } from '#lib/services/metadata.js';
import type { ApiEndpoint, ApiEndpointTag, ApiModel } from '#lib/services/open-api.js';
import { describe, expect, it } from 'vitest';

const newEndpoint = (endpoint: Partial<ApiEndpoint>) =>
  ({ method: 'GET', route: '/assets/{id}', operationId: 'getAssetInfo', ...endpoint }) as ApiEndpoint;

describe('metadata', () => {
  describe(getEndpointMetadata.name, () => {
    it('names the operation and its route', () => {
      const endpoint = newEndpoint({ summary: 'Retrieve an asset', description: 'Retrieve a specific asset.' });
      expect(getEndpointMetadata(endpoint)).toEqual({
        title: 'Retrieve an asset · GET /assets/{id}',
        description: 'Retrieve a specific asset.',
      });
    });

    it('falls back to the operation id and summary', () => {
      expect(getEndpointMetadata(newEndpoint({}))).toEqual({
        title: 'getAssetInfo · GET /assets/{id}',
        description: 'getAssetInfo',
      });
      expect(getEndpointMetadata(newEndpoint({ summary: 'Retrieve an asset' })).description).toBe('Retrieve an asset');
    });
  });

  describe(getTagMetadata.name, () => {
    it('names the tag and uses its description', () => {
      const tag = { name: 'Assets', description: 'An asset is an image or video.' } as ApiEndpointTag;
      expect(getTagMetadata(tag)).toEqual({
        title: 'Assets · Endpoints',
        description: 'An asset is an image or video.',
      });
    });

    it('describes a tag without a description', () => {
      expect(getTagMetadata({ name: 'Assets' } as ApiEndpointTag).description).toBe(
        'Assets endpoints in the Immich API',
      );
    });
  });

  describe(getModelMetadata.name, () => {
    it('names the model', () => {
      expect(getModelMetadata({ name: 'AssetResponseDto' } as ApiModel)).toEqual({
        title: 'AssetResponseDto · Models',
        description: 'AssetResponseDto model in the Immich API',
      });
    });

    it('uses the model description when it has one', () => {
      const model = { name: 'AssetResponseDto', description: 'An asset.' } as ApiModel;
      expect(getModelMetadata(model).description).toBe('An asset.');
    });
  });
});
