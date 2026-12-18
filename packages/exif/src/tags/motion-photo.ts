import type { ContainerDirectoryItem, MotionPhotoTags } from '../types.js';

export const isMotionPhoto = (tags: MotionPhotoTags) => !!(tags.MotionPhoto || tags.MicroVideo);

export const getMotionPhotoVideo = (tags: MotionPhotoTags) => {
  const videoOffset = tags.MicroVideoOffset;
  const hasMotionPhotoVideo = !!tags.MotionPhotoVideo;
  const hasEmbeddedVideoFile = tags.EmbeddedVideoType === 'MotionPhoto_Data' && !!tags.EmbeddedVideoFile;
  const directory = Array.isArray(tags.ContainerDirectory)
    ? (tags.ContainerDirectory as ContainerDirectoryItem[])
    : null;

  let length = 0;
  let padding = 0;

  if (tags.MotionPhoto && directory) {
    for (const entry of directory) {
      if (entry?.Item?.Semantic === 'MotionPhoto') {
        length = entry.Item.Length ?? 0;
        padding = entry.Item.Padding ?? 0;
        break;
      }
    }
  }

  if (tags.MicroVideo && typeof videoOffset === 'number') {
    length = videoOffset;
  }

  return { length, padding, hasMotionPhotoVideo, hasEmbeddedVideoFile };
};
