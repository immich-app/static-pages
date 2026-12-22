import { isDateTimeEvidenceTag } from '@immich/exif';
import { Constants } from '#lib/exif/constants.js';

export const isIgnoredDateTag = (tag: string, value: unknown) =>
  !isDateTimeEvidenceTag(tag) && !Constants.Evidence.FileTimeTags.has(tag) && looksLikeDate(value);

const looksLikeDate = (value: unknown): boolean =>
  Array.isArray(value)
    ? value.some((item) => looksLikeDate(item))
    : typeof value === 'string' && Constants.Evidence.DatePattern.test(value);
