import { Constants } from '../constants.js';
import { GpsStatus, type CoordinateTags, type GpsLocation, type PreparedTags } from '../types.js';
import { isBlank, isString, roundToDecimalPlaces, toFloat } from './tag-values.js';

interface Coordinate {
  degrees: number;
  minutes?: number;
  seconds?: number;
  direction?: string;
  remainder: string;
}

type Axis = typeof Constants.Gps.Latitude | typeof Constants.Gps.Longitude;

export const parseGpsLocation = (tags: PreparedTags): GpsLocation => {
  let latitude = parseSingleCoordinate(tags.GPSLatitude);
  let longitude = parseSingleCoordinate(tags.GPSLongitude);
  if (latitude === undefined || longitude === undefined) {
    const position = parsePosition(tags.GPSPosition);
    latitude ??= position?.latitude;
    longitude ??= position?.longitude;
  }

  if (latitude === undefined || longitude === undefined) {
    return { status: GpsStatus.Missing };
  }

  if (latitude === 0 && longitude === 0) {
    return { status: GpsStatus.Invalid };
  }

  const geolocationPosition = parsePosition(tags.GeolocationPosition);
  const latitudeResult = applyReference(Constants.Gps.Latitude, latitude, tags.GPSLatitudeRef);
  const longitudeResult = applyReference(Constants.Gps.Longitude, longitude, tags.GPSLongitudeRef);
  if (latitudeResult === undefined || longitudeResult === undefined) {
    return { status: GpsStatus.Invalid };
  }

  const geolocationDistanceKm = tags.GeolocationDistance;
  const signs =
    geolocationPosition === undefined || geolocationDistanceKm === undefined
      ? undefined
      : getSignsAtGeolocationDistance(
          { latitude: latitudeResult, longitude: longitudeResult },
          geolocationPosition,
          geolocationDistanceKm,
        );

  return {
    status: GpsStatus.Valid,
    latitude: signs?.[0] === -1 ? -latitudeResult : latitudeResult,
    longitude: signs?.[1] === -1 ? -longitudeResult : longitudeResult,
  };
};

const parseSingleCoordinate = (value?: number | string) => {
  if (!isString(value)) {
    return value;
  }

  const coordinate = parseCoordinate(value);
  return coordinate && toDecimalDegrees(coordinate);
};

const parsePosition = (value?: string) => {
  if (value === undefined || isBlank(value)) {
    return;
  }

  const input = value.trim();
  if (Constants.Patterns.DecimalCoordinates.test(input)) {
    const [latitude, longitude] = input
      .split(Constants.Patterns.CoordinatesSeparator)
      .map((part) => toFloat(part))
      .map((part) => (part === undefined ? undefined : roundGpsDecimal(part)));
    return latitude === undefined || longitude === undefined ? undefined : { latitude, longitude };
  }

  const first = parseCoordinate(input, { expectRemainder: true });
  const second = first && !isBlank(first.remainder) ? parseCoordinate(first.remainder) : undefined;
  if (!first?.direction || !second?.direction || isLatitude(first.direction) === isLatitude(second.direction)) {
    return;
  }

  const [latitude, longitude] = (isLatitude(first.direction) ? [first, second] : [second, first]).map((coordinate) =>
    toDecimalDegrees(coordinate),
  );
  return latitude === undefined || longitude === undefined ? undefined : { latitude, longitude };
};

const isLatitude = (direction?: string) =>
  direction === Constants.Gps.Latitude.PositiveRef || direction === Constants.Gps.Latitude.NegativeRef;

const parseCoordinate = (value: string, { expectRemainder = false } = {}): Coordinate | undefined => {
  const input = value.trim();
  if (input.length === 0) {
    return;
  }

  if (Constants.Patterns.DecimalCoordinate.test(input)) {
    const parsed = toFloat(input);
    return parsed === undefined ? undefined : { degrees: roundGpsDecimal(parsed), remainder: '' };
  }

  const dms = Constants.Patterns.DmsCoordinate.exec(input);
  const dm = dms ? undefined : Constants.Patterns.DmCoordinate.exec(input);
  const d = dms || dm ? undefined : Constants.Patterns.DCoordinate.exec(input);
  const groups = (dms ?? dm ?? d)?.groups;
  if (!groups || (!expectRemainder && !isBlank(groups.remainder))) {
    return;
  }

  const direction = groups.direction?.toUpperCase();
  const degrees = Number.parseFloat(groups.degrees);
  let minutes: number | undefined;
  let seconds: number | undefined;
  if (dms) {
    minutes = Number.parseInt(groups.minutes, 10);
    seconds = Number.parseFloat(groups.seconds);
    if (minutes >= Constants.Gps.ArcMinutesPerDegree || seconds >= Constants.Gps.ArcSecondsPerArcMinute) {
      return;
    }
  } else if (dm) {
    minutes = Number.parseFloat(groups.minutes);
    if (minutes >= Constants.Gps.ArcMinutesPerDegree) {
      return;
    }
  }

  if (Math.abs(degrees) > getMaxDegrees(direction)) {
    return;
  }

  const coordinate = { degrees, minutes, seconds, direction, remainder: groups.remainder?.trim() ?? '' };
  return toDecimalDegrees(coordinate) === undefined ? undefined : coordinate;
};

const getMaxDegrees = (direction?: string) =>
  isLatitude(direction) ? Constants.Gps.Latitude.MaxDegrees : Constants.Gps.Longitude.MaxDegrees;

const toDecimalDegrees = ({ degrees, minutes = 0, seconds = 0, direction }: Coordinate) => {
  let decimal = Math.abs(degrees);
  decimal += Math.abs(minutes) / Constants.Gps.ArcMinutesPerDegree;
  decimal += Math.abs(seconds) / (Constants.Gps.ArcMinutesPerDegree * Constants.Gps.ArcSecondsPerArcMinute);
  if (
    direction === Constants.Gps.Latitude.NegativeRef ||
    direction === Constants.Gps.Longitude.NegativeRef ||
    Math.sign(degrees) < 0
  ) {
    decimal = -decimal;
  }

  return Math.abs(decimal) > getMaxDegrees(direction) ? undefined : roundGpsDecimal(decimal);
};

const roundGpsDecimal = (value: number) => roundToDecimalPlaces(value, Constants.Gps.DecimalPlaces);

const applyReference = (axis: Axis, value: number, rawRef?: string) => {
  let ref = (rawRef ?? '').trim().toUpperCase().slice(0, 1);
  if (!isBlank(rawRef) && ref !== axis.PositiveRef && ref !== axis.NegativeRef) {
    ref = value < 0 ? axis.NegativeRef : axis.PositiveRef;
  }

  if (Math.abs(value) > axis.MaxDegrees) {
    return;
  }

  return roundGpsDecimal(ref === axis.NegativeRef ? -Math.abs(value) : value);
};

const getDistanceKm = (a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) => {
  const radians = Math.PI / 180;
  const sinLatitude = Math.sin(((b.latitude - a.latitude) * radians) / 2);
  const sinLongitude = Math.sin(((b.longitude - a.longitude) * radians) / 2);
  const h = sinLatitude ** 2 + Math.cos(a.latitude * radians) * Math.cos(b.latitude * radians) * sinLongitude ** 2;
  return 2 * Constants.Gps.EarthRadiusKm * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
};

const getSignsAtGeolocationDistance = (
  coordinates: { latitude: number; longitude: number },
  geolocationPosition: { latitude: number; longitude: number },
  geolocationDistanceKm: number,
) => {
  const matches = [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ]
    .map((signs) => ({
      signs,
      position: { latitude: signs[0] * coordinates.latitude, longitude: signs[1] * coordinates.longitude },
    }))
    .filter(
      ({ position }) =>
        Math.abs(getDistanceKm(position, geolocationPosition) - geolocationDistanceKm) <=
        Constants.Gps.GeolocationDistanceToleranceKm,
    );
  const [first] = matches;
  const isSamePlace =
    first !== undefined &&
    matches.every(
      ({ position }) => getDistanceKm(position, first.position) <= Constants.Gps.GeolocationDistanceToleranceKm,
    );
  return isSamePlace ? first.signs : undefined;
};

export const hasGeo = (tags: CoordinateTags) => {
  const lat = Number(tags.GPSLatitude);
  const lng = Number(tags.GPSLongitude);
  return !Number.isNaN(lat) && !Number.isNaN(lng) && (lat !== 0 || lng !== 0);
};
