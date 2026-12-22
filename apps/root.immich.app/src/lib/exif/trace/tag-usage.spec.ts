import { RuleId, RuleOutcome, TagSource, TraceReason, type RuleEvent } from '@immich/exif';
import { describe, expect, it } from 'vitest';
import { TagStatus } from '#lib/exif/enums.js';
import { describeTags } from './tag-usage';

const newEvent = (event: Partial<RuleEvent> & Pick<RuleEvent, 'rule' | 'subject'>): RuleEvent => ({
  outcome: RuleOutcome.NotApplicable,
  ...event,
});

const selectedDate = (subject: string, source = TagSource.Media) =>
  newEvent({ rule: RuleId.DateFirstValidTag, source, subject, outcome: RuleOutcome.Selected });

const lowerPriority = (subject: string, winner: string) =>
  newEvent({
    rule: RuleId.DateFirstValidTag,
    source: TagSource.Media,
    subject,
    reason: TraceReason.LowerPriority,
    detail: { tag: winner },
  });

const usedZone = (subject: string) =>
  newEvent({ rule: RuleId.ZoneUseInferred, subject, outcome: RuleOutcome.Selected });

const usageOf = (rows: { tag: string; usage?: { status: TagStatus; note: string } }[], tag: string) =>
  rows.find((row) => row.tag === tag)?.usage;

describe(describeTags.name, () => {
  it('marks the tag the date came from as used', () => {
    const { media } = describeTags({ tags: { DateTimeOriginal: '2024:06:01 14:30:00' } }, [
      selectedDate('DateTimeOriginal'),
    ]);

    expect(media).toEqual([
      {
        tag: 'DateTimeOriginal',
        value: '2024:06:01 14:30:00',
        usage: { status: TagStatus.Used, note: 'Used for the date' },
        isRelevant: true,
      },
    ]);
  });

  it('marks the tag a zone rule used as used for the time zone', () => {
    const { media } = describeTags({ tags: { OffsetTimeOriginal: '+07:00' } }, [
      newEvent({
        rule: RuleId.ZoneOffsetTag,
        source: TagSource.Media,
        subject: 'OffsetTimeOriginal',
        outcome: RuleOutcome.Selected,
      }),
      usedZone('OffsetTimeOriginal'),
    ]);

    expect(usageOf(media, 'OffsetTimeOriginal')).toEqual({ status: TagStatus.Used, note: 'Used for the time zone' });
  });

  it('gives the reason a date tag was skipped', () => {
    const { media } = describeTags(
      { tags: { DateTimeOriginal: 'garbage', CreateDate: '2024:06:01 14:30:00', ModifyDate: '2024:06:01 14:30:00' } },
      [
        newEvent({
          rule: RuleId.DateFirstValidTag,
          source: TagSource.Media,
          subject: 'DateTimeOriginal',
          outcome: RuleOutcome.Rejected,
          reason: TraceReason.Unparseable,
        }),
        selectedDate('CreateDate'),
      ],
    );

    expect(usageOf(media, 'DateTimeOriginal')).toEqual({
      status: TagStatus.Skipped,
      note: 'Skipped: not a date with a time',
    });
  });

  it('names the tag that took priority', () => {
    const { media } = describeTags(
      { tags: { SubSecDateTimeOriginal: '2022:03:11 19:31:30.774', DateTimeOriginal: '2022:03:11 19:31:30' } },
      [selectedDate('SubSecDateTimeOriginal'), lowerPriority('DateTimeOriginal', 'SubSecDateTimeOriginal')],
    );

    expect(usageOf(media, 'DateTimeOriginal')).toEqual({
      status: TagStatus.Skipped,
      note: 'Skipped: lower priority than SubSecDateTimeOriginal',
    });
  });

  it('splits a composite zone subject into the tags it compared', () => {
    const { media } = describeTags(
      { tags: { SubSecDateTimeOriginal: '2026:11:27 12:41:13.594', GPSDateTime: '2026:11:27 17:41:12Z' } },
      [
        selectedDate('SubSecDateTimeOriginal'),
        lowerPriority('GPSDateTime', 'SubSecDateTimeOriginal'),
        usedZone('SubSecDateTimeOriginal - GPSDateTime'),
      ],
    );

    expect(media.map(({ tag, usage }) => [tag, usage?.note])).toEqual([
      ['SubSecDateTimeOriginal', 'Used for the date and time zone'],
      ['GPSDateTime', 'Used for the time zone'],
    ]);
  });

  it('prefers the reason given for the tag alone over one given for a tag list', () => {
    const { media } = describeTags(
      { tags: { DateTimeOriginal: '2015:04:26 17:48:51', CreateDate: '2015:04:26 17:48:51', TimeCreated: '17:48:51' } },
      [
        newEvent({
          rule: RuleId.ZoneDatestampOffset,
          source: TagSource.Media,
          subject: 'DateTimeOriginal,CreateDate,TimeCreated',
          reason: TraceReason.NoDatestampOffset,
        }),
        selectedDate('DateTimeOriginal'),
        lowerPriority('CreateDate', 'DateTimeOriginal'),
      ],
    );

    expect(media.map(({ tag, usage }) => [tag, usage?.note])).toEqual([
      ['DateTimeOriginal', 'Used for the date'],
      ['CreateDate', 'Skipped: lower priority than DateTimeOriginal'],
      ['TimeCreated', 'Skipped: no datestamp carries a non-UTC offset'],
    ]);
  });

  it('prefers the reason of a rule that read the tag over one that could not run', () => {
    const { media } = describeTags(
      {
        tags: {
          DateTimeOriginal: '2024:06:01 14:30:00',
          OffsetTimeOriginal: '+02:00',
          GPSDateTime: '2024:06:01 12:30:00Z',
        },
      },
      [
        newEvent({
          rule: RuleId.ZoneOffsetTag,
          source: TagSource.Media,
          subject: 'OffsetTimeOriginal',
          outcome: RuleOutcome.Selected,
          result: 'UTC+2',
        }),
        newEvent({
          rule: RuleId.ZoneUtcDeltaOverLocation,
          source: TagSource.Media,
          subject: 'GPSDateTime,DateTimeUTC,GPSDateTimeStamp,SonyDateTime2',
          reason: TraceReason.NoLocationZone,
        }),
        newEvent({
          rule: RuleId.ZoneUtcTimestampDeltaGated,
          source: TagSource.Media,
          subject: 'DateTimeOriginal - GPSDateTime',
          reason: TraceReason.LowerPriority,
          detail: { tag: 'OffsetTimeOriginal' },
          result: 'UTC+2',
        }),
        selectedDate('DateTimeOriginal'),
        usedZone('OffsetTimeOriginal'),
      ],
    );

    expect(media.map(({ tag, usage }) => [tag, usage?.note])).toEqual([
      ['DateTimeOriginal', 'Used for the date'],
      ['OffsetTimeOriginal', 'Used for the time zone'],
      ['GPSDateTime', 'Skipped: lower priority than OffsetTimeOriginal'],
    ]);
  });

  it('marks a date or zone tag no rule needed as skipped', () => {
    const { media } = describeTags({ tags: { OffsetTimeOriginal: '+07:00', OffsetTimeDigitized: '+07:00' } }, [
      usedZone('OffsetTimeOriginal'),
    ]);

    expect(usageOf(media, 'OffsetTimeDigitized')).toEqual({ status: TagStatus.Skipped, note: 'Skipped: not needed' });
  });

  it('leaves tags that are not dates or zones unmarked', () => {
    const { media } = describeTags({ tags: { Make: 'Apple', MIMEType: 'image/jpeg', GPSLatitude: 35.66 } }, [
      newEvent({
        rule: RuleId.ZoneVideoDefaultUtc,
        source: TagSource.Media,
        subject: 'MIMEType',
        reason: TraceReason.NotVideo,
      }),
    ]);

    expect(media.map(({ usage }) => usage)).toEqual([undefined, undefined, undefined]);
  });

  it('marks GPS coordinates a zone rule used', () => {
    const { media } = describeTags({ tags: { GPSLatitude: 35.66, GPSLongitude: 139.75, Make: 'Google' } }, [
      usedZone('GPSLatitude,GPSLongitude'),
    ]);

    expect(media.map(({ tag, usage }) => [tag, usage?.note])).toEqual([
      ['GPSLatitude', 'Used for the time zone'],
      ['GPSLongitude', 'Used for the time zone'],
      ['Make', undefined],
    ]);
  });

  it('keeps sidecar and media tags of the same name apart', () => {
    const { media, sidecar } = describeTags(
      {
        tags: { DateTimeOriginal: '2024:06:01 14:30:00', OffsetTimeOriginal: '+02:00' },
        sidecarTags: { DateTimeOriginal: '2024:06:01 09:00:00', TimeZone: 'Europe/Berlin' },
      },
      [
        newEvent({
          rule: RuleId.ZoneImmichSidecar,
          source: TagSource.Sidecar,
          subject: 'TimeZone',
          outcome: RuleOutcome.Selected,
        }),
        newEvent({
          rule: RuleId.SidecarDateReplacesMedia,
          source: TagSource.Sidecar,
          subject: 'DateTimeOriginal',
          outcome: RuleOutcome.Selected,
          reason: TraceReason.MediaDatesDropped,
        }),
        selectedDate('DateTimeOriginal', TagSource.Sidecar),
        newEvent({
          rule: RuleId.SidecarZoneOverrides,
          source: TagSource.Sidecar,
          subject: 'TimeZone',
          outcome: RuleOutcome.Selected,
        }),
      ],
    );

    expect(media.map(({ tag, usage }) => [tag, usage?.note])).toEqual([
      ['DateTimeOriginal', 'Skipped: media date tags and media zone dropped'],
      ['OffsetTimeOriginal', 'Skipped: media date tags and media zone dropped'],
    ]);
    expect(sidecar?.map(({ tag, usage }) => [tag, usage?.note])).toEqual([
      ['DateTimeOriginal', 'Used for the date'],
      ['TimeZone', 'Used for the time zone'],
    ]);
  });

  it('marks a media tag hidden by an invalid sidecar value as skipped', () => {
    const { media } = describeTags(
      { tags: { DateTimeOriginal: '2024:06:01 14:30:00' }, sidecarTags: { DateTimeOriginal: 'garbage' } },
      [
        newEvent({
          rule: RuleId.SidecarMasksMediaTags,
          source: TagSource.Sidecar,
          subject: 'DateTimeOriginal',
          outcome: RuleOutcome.Selected,
          reason: TraceReason.SidecarHidesMedia,
          detail: { rejection: TraceReason.Unparseable },
        }),
      ],
    );

    expect(usageOf(media, 'DateTimeOriginal')).toEqual({
      status: TagStatus.Skipped,
      note: 'Skipped: sidecar value hides the media value (not a date with a time)',
    });
  });

  it('lists date-like tags the engine ignores inline, in file order', () => {
    const { media, sidecar } = describeTags(
      {
        tags: { ProfileDateTime: '2017:07:07 13:22:32', DateTimeOriginal: '2024:06:01 14:30:00' },
        sidecarTags: { MetadataDate: '2024:06:02 10:00:00' },
      },
      [selectedDate('DateTimeOriginal')],
    );

    expect(media).toEqual([
      {
        tag: 'ProfileDateTime',
        value: '2017:07:07 13:22:32',
        usage: { status: TagStatus.NotRead, note: 'Not read by the engine' },
        isRelevant: true,
      },
      expect.objectContaining({ tag: 'DateTimeOriginal', usage: expect.objectContaining({ status: TagStatus.Used }) }),
    ]);
    expect(sidecar).toEqual([
      expect.objectContaining({ tag: 'MetadataDate', usage: expect.objectContaining({ status: TagStatus.NotRead }) }),
    ]);
  });

  it('keeps every other tag, marked as not relevant', () => {
    const { media } = describeTags({ tags: { Software: '17.5', DateTimeOriginal: '2024:06:01 14:30:00' } }, [
      selectedDate('DateTimeOriginal'),
    ]);

    expect(media.map(({ tag, isRelevant }) => [tag, isRelevant])).toEqual([
      ['Software', false],
      ['DateTimeOriginal', true],
    ]);
  });
});
