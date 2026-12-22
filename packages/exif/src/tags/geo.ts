import type { CoordinateTags } from './types.js';

export const hasGeo = (tags: CoordinateTags) => {
  const lat = Number(tags.GPSLatitude);
  const lng = Number(tags.GPSLongitude);
  return !Number.isNaN(lat) && !Number.isNaN(lng) && (lat !== 0 || lng !== 0);
};
