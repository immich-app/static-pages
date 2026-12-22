import { describe, expect, it } from 'vitest';
import { getMotionPhotoVideo, isMotionPhoto } from '../../src/index.js';

describe(isMotionPhoto.name, () => {
  it.each([
    { name: 'MotionPhoto set', tags: { MotionPhoto: 1 }, expected: true },
    { name: 'MicroVideo set', tags: { MicroVideo: 1 }, expected: true },
    { name: 'both zero', tags: { MotionPhoto: 0, MicroVideo: 0 }, expected: false },
    { name: 'neither tag', tags: {}, expected: false },
  ])('returns $expected for $name', ({ tags, expected }) => {
    expect(isMotionPhoto(tags)).toBe(expected);
  });
});

describe(getMotionPhotoVideo.name, () => {
  const directory = [
    { Item: { Semantic: 'Primary', Length: 0 } },
    { Item: { Semantic: 'MotionPhoto', Length: 900, Padding: 12 } },
    { Item: { Semantic: 'MotionPhoto', Length: 1, Padding: 1 } },
  ];

  it.each([
    {
      name: 'no tags',
      tags: {},
      expected: { length: 0, padding: 0, hasMotionPhotoVideo: false, hasEmbeddedVideoFile: false },
    },
    {
      name: 'the first MotionPhoto directory item',
      tags: { MotionPhoto: 1, ContainerDirectory: directory },
      expected: { length: 900, padding: 12, hasMotionPhotoVideo: false, hasEmbeddedVideoFile: false },
    },
    {
      name: 'a directory item without length or padding',
      tags: { MotionPhoto: 1, ContainerDirectory: [{ Item: { Semantic: 'MotionPhoto' } }] },
      expected: { length: 0, padding: 0, hasMotionPhotoVideo: false, hasEmbeddedVideoFile: false },
    },
    {
      name: 'directory entries without an item',
      tags: { MotionPhoto: 1, ContainerDirectory: [null, {}, { Item: { Semantic: 'Primary', Length: 5 } }] },
      expected: { length: 0, padding: 0, hasMotionPhotoVideo: false, hasEmbeddedVideoFile: false },
    },
    {
      name: 'a directory that is not an array',
      tags: { MotionPhoto: 1, ContainerDirectory: 'oops' },
      expected: { length: 0, padding: 0, hasMotionPhotoVideo: false, hasEmbeddedVideoFile: false },
    },
    {
      name: 'a directory without MotionPhoto set',
      tags: { ContainerDirectory: directory },
      expected: { length: 0, padding: 0, hasMotionPhotoVideo: false, hasEmbeddedVideoFile: false },
    },
    {
      name: 'the MicroVideo offset',
      tags: { MicroVideo: 1, MicroVideoOffset: 4000 },
      expected: { length: 4000, padding: 0, hasMotionPhotoVideo: false, hasEmbeddedVideoFile: false },
    },
    {
      name: 'a MicroVideo offset over the directory length',
      tags: { MotionPhoto: 1, MicroVideo: 1, MicroVideoOffset: 4000, ContainerDirectory: directory },
      expected: { length: 4000, padding: 12, hasMotionPhotoVideo: false, hasEmbeddedVideoFile: false },
    },
    {
      name: 'a MicroVideo offset that is not a number',
      tags: { MicroVideo: 1, MicroVideoOffset: '4000' as unknown as number },
      expected: { length: 0, padding: 0, hasMotionPhotoVideo: false, hasEmbeddedVideoFile: false },
    },
    {
      name: 'an offset without MicroVideo',
      tags: { MicroVideoOffset: 4000 },
      expected: { length: 0, padding: 0, hasMotionPhotoVideo: false, hasEmbeddedVideoFile: false },
    },
    {
      name: 'a MotionPhotoVideo tag',
      tags: { MotionPhotoVideo: 'binary' },
      expected: { length: 0, padding: 0, hasMotionPhotoVideo: true, hasEmbeddedVideoFile: false },
    },
    {
      name: 'an embedded motion photo file',
      tags: { EmbeddedVideoType: 'MotionPhoto_Data', EmbeddedVideoFile: 'binary' },
      expected: { length: 0, padding: 0, hasMotionPhotoVideo: false, hasEmbeddedVideoFile: true },
    },
    {
      name: 'an embedded file of another type',
      tags: { EmbeddedVideoType: 'Other', EmbeddedVideoFile: 'binary' },
      expected: { length: 0, padding: 0, hasMotionPhotoVideo: false, hasEmbeddedVideoFile: false },
    },
    {
      name: 'an embedded type without a file',
      tags: { EmbeddedVideoType: 'MotionPhoto_Data' },
      expected: { length: 0, padding: 0, hasMotionPhotoVideo: false, hasEmbeddedVideoFile: false },
    },
  ])('returns the video for $name', ({ tags, expected }) => {
    expect(getMotionPhotoVideo(tags)).toEqual(expected);
  });
});
