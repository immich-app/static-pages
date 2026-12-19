import { Constants } from '../constants.js';
import { parseZone } from '../parse/zone.js';
import type { CoordinateTimeZoneLookup } from '../types.js';
import type { PreparedTags } from './prepared-tags.js';

export const getGeolocationZone = (tags: PreparedTags) => parseZone(tags[Constants.Tags.GeolocationTimeZone]?.value);

export const lookUpCoordinates = (
  { latitude, longitude }: { latitude: number; longitude: number },
  lookupTimeZone: CoordinateTimeZoneLookup,
) => {
  try {
    const lookedUp = lookupTimeZone(latitude, longitude);
    return { lookedUp, zone: parseZone(lookedUp) };
  } catch {
    return { failed: true };
  }
};
