import { ExifOrientation } from '../enum.js';
import type { FaceRegionTags, RegionInfo } from './types.js';
import { isOrientationSidewards } from './orientation.js';

export const hasTaggedFaces = <T extends FaceRegionTags>(tags: T): tags is T & { RegionInfo: RegionInfo } => {
  return tags.RegionInfo !== undefined && tags.RegionInfo.AppliedToDimensions && tags.RegionInfo.RegionList.length > 0;
};

export const orientRegionInfo = (regionInfo: RegionInfo, orientation: ExifOrientation | undefined): RegionInfo => {
  if (orientation === undefined || orientation === ExifOrientation.Horizontal) {
    return regionInfo;
  }

  const isSidewards = isOrientationSidewards(orientation);

  const adjustedAppliedToDimensions = isSidewards
    ? {
        ...regionInfo.AppliedToDimensions,
        W: regionInfo.AppliedToDimensions.H,
        H: regionInfo.AppliedToDimensions.W,
      }
    : regionInfo.AppliedToDimensions;

  const adjustedRegionList = regionInfo.RegionList.map((region) => {
    let { X, Y, W, H } = region.Area;

    X = Number(X);
    Y = Number(Y);
    W = Number(W);
    H = Number(H);

    switch (orientation) {
      case ExifOrientation.MirrorHorizontal: {
        X = 1 - X;
        break;
      }
      case ExifOrientation.Rotate180: {
        [X, Y] = [1 - X, 1 - Y];
        break;
      }
      case ExifOrientation.MirrorVertical: {
        Y = 1 - Y;
        break;
      }
      case ExifOrientation.MirrorHorizontalRotate270CW: {
        [X, Y] = [Y, X];
        break;
      }
      case ExifOrientation.Rotate90CW: {
        [X, Y] = [1 - Y, X];
        break;
      }
      case ExifOrientation.MirrorHorizontalRotate90CW: {
        [X, Y] = [1 - Y, 1 - X];
        break;
      }
      case ExifOrientation.Rotate270CW: {
        [X, Y] = [Y, 1 - X];
        break;
      }
    }
    if (isSidewards) {
      [W, H] = [H, W];
    }
    return {
      ...region,
      Area: { ...region.Area, X, Y, W, H },
    };
  });

  return {
    ...regionInfo,
    AppliedToDimensions: adjustedAppliedToDimensions,
    RegionList: adjustedRegionList,
  };
};
