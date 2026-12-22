import { Constants } from '../constants.js';
import type { RawTags } from '../types.js';
import { preparedTagsSchema } from './prepared-tags.js';

export const isDateTimeEvidenceTag = (tag: string) => Object.hasOwn(preparedTagsSchema.shape, tag);

export const isDateOrZoneTag = (tag: string) => Constants.Tags.DateOrZone.has(tag);

export const pickDateTimeEvidence = (tags: RawTags): RawTags =>
  Object.fromEntries(Object.entries(tags).filter(([tag]) => isDateTimeEvidenceTag(tag)));
