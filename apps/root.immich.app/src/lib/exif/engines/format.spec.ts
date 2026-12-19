import { Confidence, TimePrecision, ZonePrecision } from '@immich/exif';
import { DateTime, Settings } from 'luxon';
import { beforeEach, describe, expect, it } from 'vitest';
import { formatDate, formatTime, formatZone } from './format';
import type { EngineSummary } from './types';

const newSummary = ({
  instant = '2026-11-27T17:41:13.594Z',
  local = '2026-11-27T12:41:13.594Z',
  timeZone = 'UTC-5' as string | null,
  time = TimePrecision.Subsecond as TimePrecision | null,
} = {}): EngineSummary => ({
  instant: DateTime.fromISO(instant, { zone: 'utc' }),
  local: DateTime.fromISO(local, { zone: 'utc' }),
  timeZone,
  dateSource: 'SubSecDateTimeOriginal',
  timeZoneSource: 'zone.utc-delta-over-location',
  precision: time ? { time, zone: ZonePrecision.Offset } : null,
  confidence: {
    date: Confidence.High,
    dateScore: 97,
    dateReasons: [],
    timeZone: Confidence.High,
    timeZoneScore: 97,
    timeZoneReasons: [],
  },
});

beforeEach(() => {
  Settings.defaultLocale = 'en-US';
});

describe(formatDate.name, () => {
  it('shows the weekday and the full date of the local time', () => {
    expect(formatDate(newSummary())).toBe('Friday, November 27, 2026');
  });

  it('follows the viewer locale', () => {
    Settings.defaultLocale = 'de-DE';

    expect(formatDate(newSummary())).toBe('Freitag, 27. November 2026');
  });
});

describe(formatTime.name, () => {
  it.each([
    [TimePrecision.Subsecond, '12:41:13 PM'],
    [TimePrecision.Second, '12:41:13 PM'],
    [TimePrecision.Minute, '12:41 PM'],
    [TimePrecision.Date, undefined],
    [null, '12:41:13 PM'],
  ])('shows a %s precision time as %s', (time, expected) => {
    expect(formatTime(newSummary({ time }))).toBe(expected);
  });

  it('shows the local time of the zone, not the UTC time', () => {
    expect(formatTime(newSummary({ local: '2026-11-28T02:41:13Z', timeZone: 'Asia/Tokyo' }))).toBe('2:41:13 AM');
  });

  it('shows a zone-less time as written, without conversion', () => {
    const summary = newSummary({ instant: '2026-11-27T12:41:13Z', local: '2026-11-27T12:41:13Z', timeZone: null });

    expect(formatTime(summary)).toBe('12:41:13 PM');
  });
});

describe(formatZone.name, () => {
  it.each([
    ['UTC-5', 'UTC−5'],
    ['UTC-03:30', 'UTC−03:30'],
    ['UTC+2', 'UTC+2'],
    ['America/Port-au-Prince', 'America/Port-au-Prince'],
  ])('shows %s as %s', (zone, expected) => {
    expect(formatZone(zone)).toBe(expected);
  });
});
