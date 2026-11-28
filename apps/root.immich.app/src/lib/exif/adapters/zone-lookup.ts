import type { CoordinateTimeZoneLookup } from '@immich/exif';

export type ZoneLookup = { lookupTimeZone: CoordinateTimeZoneLookup; lookupAvailable: boolean };

let loaded: Promise<ZoneLookup> | undefined;

export const loadZoneLookup = () => {
  loaded ??= importZoneLookup();
  return loaded;
};

const importZoneLookup = async (): Promise<ZoneLookup> => {
  try {
    const { default: tzlookup } = await import('@photostructure/tz-lookup');
    return {
      lookupTimeZone: (latitude, longitude) => {
        try {
          return tzlookup(latitude, longitude);
        } catch {
          return undefined;
        }
      },
      lookupAvailable: true,
    };
  } catch {
    return { lookupTimeZone: () => undefined, lookupAvailable: false };
  }
};
