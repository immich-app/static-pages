import { Constants } from '../constants.js';
import { ExifOrientation } from '../enum.js';
import type { DimensionTags, RotationTags } from './types.js';

export const isOrientationSidewards = (orientation: ExifOrientation | number): boolean =>
  Constants.Orientation.Sidewards.has(orientation);

export const getImageDimensions = (exifTags: DimensionTags): { width?: number; height?: number } => {
  let [width, height] =
    exifTags.ImageSize?.toString()
      ?.split('x')
      ?.map((dim) => Number.parseInt(dim) || undefined) ?? [];
  if (!width || !height) {
    [width, height] = [exifTags.ImageWidth, exifTags.ImageHeight];
  }
  return { width, height };
};

export const getHeifOrientation = (exifTags: RotationTags): ExifOrientation | null => {
  const rotation = typeof exifTags.Rotation === 'number' ? exifTags.Rotation : undefined;
  switch (rotation) {
    case 0: {
      return ExifOrientation.Horizontal;
    }
    case 1: {
      return ExifOrientation.Rotate270CW;
    }
    case 2: {
      return ExifOrientation.Rotate180;
    }
    case 3: {
      return ExifOrientation.Rotate90CW;
    }
    default: {
      return null;
    }
  }
};
