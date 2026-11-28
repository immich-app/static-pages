import { Duration } from 'luxon';
import type { BitDepthTags, DurationTags, LensTags } from '../types.js';

export const getLensModel = (exifTags: LensTags): string | null => {
  const lensModel = String(
    exifTags.LensID ?? exifTags.LensType ?? exifTags.LensSpec ?? exifTags.LensModel ?? '',
  ).trim();
  if (lensModel === '----') {
    return null;
  }
  if (lensModel.startsWith('Unknown')) {
    return null;
  }
  return lensModel || null;
};

export const getBitsPerSample = (tags: BitDepthTags): number | null => {
  const bitDepthTags = [
    tags.BitsPerSample,
    tags.ComponentBitDepth,
    tags.ImagePixelDepth,
    tags.BitDepth,
    tags.ColorBitDepth,
  ].map((tag) => (typeof tag === 'string' ? Number.parseInt(tag) : tag));

  let bitsPerSample = bitDepthTags.find((tag) => typeof tag === 'number' && !Number.isNaN(tag)) ?? null;
  if (bitsPerSample && bitsPerSample >= 24 && bitsPerSample % 3 === 0) {
    bitsPerSample /= 3;
  }

  return bitsPerSample;
};

export const getDuration = (tags: DurationTags): number | null => {
  const duration = tags.Duration;
  const seconds = typeof duration === 'number' ? duration : Number.parseFloat(duration as string);
  return Number.isFinite(seconds) ? Math.round(Duration.fromObject({ seconds }).toMillis()) : null;
};
