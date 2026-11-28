import type { BurstTags } from '../types.js';

export const getAutoStackId = (tags: BurstTags | null): string | null => {
  if (!tags) {
    return null;
  }
  return tags.BurstID ?? tags.BurstUUID ?? tags.CameraBurstID ?? tags.MediaUniqueID ?? null;
};
