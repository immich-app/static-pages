import type { ApiEndpoint, ApiEndpointTag, ApiModel } from '#lib/services/open-api.js';
import type { Metadata } from '@immich/ui';

export const getEndpointMetadata = (endpoint: ApiEndpoint): Metadata => {
  const name = endpoint.summary || endpoint.operationId;
  return {
    title: [name, `${endpoint.method} ${endpoint.route}`].join(' · '),
    description: endpoint.description || name,
  };
};

export const getTagMetadata = (tag: ApiEndpointTag): Metadata => ({
  title: `${tag.name} · Endpoints`,
  description: tag.description || `${tag.name} endpoints in the Immich API`,
});

export const getModelMetadata = (model: ApiModel): Metadata => ({
  title: `${model.name} · Models`,
  description: model.description || `${model.name} model in the Immich API`,
});
