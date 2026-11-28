export enum TagFormat {
  Ungrouped = 'ungrouped',
  Grouped = 'grouped',
  GroupedFamilies = 'grouped-families',
  Nested = 'nested',
  Immich = 'immich',
}

export enum FileTimeSource {
  Tags = 'tags',
  Immich = 'immich',
  Assumed = 'assumed',
}

export enum InputSource {
  Paste = 'paste',
  JsonFile = 'json-file',
  Immich = 'immich',
}

export enum LookupStatus {
  Ok = 'ok',
  Unavailable = 'unavailable',
}

export enum FragmentStatus {
  None = 'none',
  Valid = 'valid',
  Invalid = 'invalid',
  UnsupportedVersion = 'unsupported-version',
}

export enum DetailView {
  Steps = 'steps',
  Tags = 'tags',
}

export enum TagStatus {
  Used = 'used',
  Skipped = 'skipped',
  NotRead = 'not-read',
}

export enum FileKind {
  Photo = 'photo',
  Video = 'video',
  Screenshot = 'screenshot',
  Scan = 'scan',
  File = 'file',
}
