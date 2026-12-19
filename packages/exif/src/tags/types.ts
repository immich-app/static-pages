export interface BurstTags {
  BurstID?: string;
  BurstUUID?: string;
  CameraBurstID?: string;
  MediaUniqueID?: string;
}

export interface CoordinateTags {
  GPSLatitude?: number | string;
  GPSLongitude?: number | string;
}

export interface RegionInfo {
  AppliedToDimensions: {
    W: number;
    H: number;
    Unit: string;
  };
  RegionList: {
    Area: {
      X: number | string;
      Y: number | string;
      W: number | string;
      H: number | string;
      Unit: string;
    };
    Rotation?: number;
    Type?: string;
    Name?: string;
  }[];
}

export interface FaceRegionTags {
  RegionInfo?: RegionInfo;
}

type StringOrNumber = string | number;

export interface KeywordTags {
  TagsList?: StringOrNumber[];
  HierarchicalSubject?: StringOrNumber[];
  Keywords?: StringOrNumber | StringOrNumber[];
}

export interface LensTags {
  LensID?: string;
  LensType?: string;
  LensSpec?: string;
  LensModel?: string | number;
}

export interface BitDepthTags {
  BitsPerSample?: number;
  ComponentBitDepth?: number;
  ImagePixelDepth?: string;
  BitDepth?: number;
  ColorBitDepth?: number;
}

export interface DurationTags {
  Duration?: number | string | { Value: number; Scale?: number };
}

export interface ContainerDirectoryItem {
  Item: {
    Length?: number;
    Mime?: string;
    Padding?: number;
    Semantic?: string;
  };
}

export interface MotionPhotoTags {
  MotionPhoto?: number;
  MicroVideo?: number;
  MicroVideoOffset?: number;
  MotionPhotoVideo?: unknown;
  EmbeddedVideoType?: string;
  EmbeddedVideoFile?: unknown;
  ContainerDirectory?: unknown;
}

export interface DimensionTags {
  ImageSize?: number | string;
  ImageWidth?: number;
  ImageHeight?: number;
}

export interface RotationTags {
  Rotation?: number;
}
