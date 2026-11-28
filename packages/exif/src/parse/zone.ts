import { DateTime, Duration, FixedOffsetZone, IANAZone, Info, Interval, Zone } from 'luxon';
import { Constants } from '../constants.js';
import { isBlank, isNumber, isString } from './tag-values.js';

interface ExtractedZone {
  zone: Zone;
  leftovers?: string;
}

export const parseZone = (input: unknown): Zone | undefined => {
  if (isNumber(input)) {
    return toOffsetZone(input);
  }

  if (!isString(input) || isBlank(input)) {
    return;
  }

  const text = input.replace(Constants.Patterns.ZuluPrefix, () => Constants.Zone.Utc.name);
  const offsetZone = toOffsetZone(parseOffsetMinutes(text));
  if (offsetZone) {
    return offsetZone;
  }

  if (!Constants.Patterns.IanaZone.test(text) || Constants.Zone.ReservedWords.has(text.toLowerCase())) {
    return;
  }

  const zone = Info.normalizeZone(text);
  return zone.isValid && (!zone.isUniversal || isValidOffsetMinutes(zone.offset(0))) ? zone : undefined;
};

export const getNamedZone = (input: unknown) => {
  const zone = parseZone(input);
  return zone?.isUniversal === false ? zone.name : undefined;
};

export const isUtcZone = (zone: Zone) => zone.isUniversal && zone.offset(0) === 0;

export const toOffsetZone = (offsetMinutes: number | undefined) =>
  isValidOffsetMinutes(offsetMinutes) ? FixedOffsetZone.instance(offsetMinutes) : undefined;

export const getMaxOffsetMinutes = () => Math.max(...[...getValidOffsetMinutes()].map((offset) => Math.abs(offset)));

export const shiftOffsetZone = (zone: Zone, minutes: number) =>
  zone.isUniversal ? FixedOffsetZone.instance(zone.offset(0) + minutes) : undefined;

export const extractZone = (value?: string | number): ExtractedZone | undefined => {
  if (isNumber(value)) {
    return toExtractedZone(toOffsetZone(Duration.fromObject({ hours: value }).as('minutes')));
  }

  if (!isString(value) || isBlank(value)) {
    return;
  }

  const wholeZone = parseZone(value);
  if (wholeZone) {
    return { zone: wholeZone };
  }

  let text = value.trim();
  let abbreviation: string | undefined;
  if (!Constants.Patterns.UtcOrZuluSuffix.test(text)) {
    const match = Constants.Patterns.TimeZoneAbbreviationSuffix.exec(text);
    if (match) {
      abbreviation = match[1];
      text = text.slice(0, match.index);
    }
  }

  if (isBlank(text)) {
    return;
  }

  const strippedZone = parseZone(text);
  if (strippedZone) {
    return { zone: strippedZone };
  }

  return extractTrailingOffset(text) ?? extractAbbreviation(text, abbreviation);
};

const isValidOffsetMinutes = (offsetMinutes: number | undefined): offsetMinutes is number =>
  offsetMinutes !== undefined && getValidOffsetMinutes().has(offsetMinutes);

const getValidOffsetMinutes = (() => {
  let offsets: Set<number> | undefined;
  return () => (offsets ??= collectValidOffsetMinutes());
})();

const collectValidOffsetMinutes = () => {
  const zones = Intl.supportedValuesOf('timeZone').map((name) => IANAZone.create(name));
  const samples = Interval.fromDateTimes(DateTime.utc(Constants.Filename.MinYear), DateTime.utc())
    .splitBy(Constants.Zone.OffsetSampleInterval)
    .flatMap(({ start }) => start?.toMillis() ?? []);
  return new Set(samples.flatMap((timestamp) => zones.map((zone) => zone.offset(timestamp))));
};

const parseOffsetMinutes = (text: string) => {
  if (Constants.Zone.UtcAliases.has(text)) {
    return 0;
  }

  const groups = Constants.Patterns.OffsetString.exec(text)?.groups;
  return groups && toOffsetMinutes(groups);
};

const toOffsetMinutes = ({
  sign = '',
  hours = '0',
  minutes = '0',
  seconds = '0',
}: Record<string, string | undefined>) => {
  const duration = Duration.fromObject({ hours: Number(hours), minutes: Number(minutes), seconds: Number(seconds) });
  return (Constants.Patterns.MinusSign.test(sign) ? -1 : 1) * duration.as('minutes');
};

const toExtractedZone = (zone: Zone | undefined, leftovers?: string): ExtractedZone | undefined => {
  if (!zone) {
    return;
  }

  return leftovers === undefined || isBlank(leftovers) ? { zone } : { zone, leftovers };
};

const extractTrailingOffset = (text: string) => {
  const match = Constants.Patterns.TrailingOffset.exec(text);
  const groups = match?.groups;
  if (!match || !groups) {
    return;
  }

  const zone = groups.Z === 'Z' ? Constants.Zone.Utc : toOffsetZone(toOffsetMinutes(groups));
  return toExtractedZone(zone, text.slice(0, match.index));
};

const extractAbbreviation = (text: string, abbreviation?: string) => {
  if (abbreviation === undefined) {
    return;
  }

  const offsetMinutes = Constants.Zone.AbbreviationOffsetMinutes[abbreviation.toUpperCase()];
  return toExtractedZone(toOffsetZone(offsetMinutes), text);
};
