import { TimePrecision } from '@immich/exif';
import { DateTime, type DateTimeFormatOptions } from 'luxon';
import type { EngineSummary } from './types';

export const formatDate = ({ local }: EngineSummary) => local.toLocaleString(DateTime.DATE_HUGE);

export const formatTime = ({ local, precision }: EngineSummary) => {
  const time = timeFormats[precision?.time ?? TimePrecision.Second];
  return time ? local.toLocaleString(time) : undefined;
};

export const formatZone = (zone: string) => zone.replace(/^UTC-/, 'UTC−');

const timeFormats: Record<TimePrecision, DateTimeFormatOptions | undefined> = {
  [TimePrecision.Date]: undefined,
  [TimePrecision.Minute]: DateTime.TIME_SIMPLE,
  [TimePrecision.Second]: DateTime.TIME_WITH_SECONDS,
  [TimePrecision.Subsecond]: DateTime.TIME_WITH_SECONDS,
};
