import { describe, expect, it } from 'vitest';
import { buildTimeline, fromEngineTrace } from './timeline';

describe(fromEngineTrace.name, () => {
  it('formats reasons with their detail values', () => {
    const events = fromEngineTrace([
      {
        rule: 'date.first-valid-tag',
        source: 'media',
        subject: 'CreateDate',
        value: '2024:06:01 14:30:00',
        outcome: 'rejected',
        reason: 'lower-priority',
        detail: { tag: 'DateTimeOriginal' },
      },
    ]);

    expect(events).toEqual([
      {
        rule: 'date.first-valid-tag',
        title: 'First valid date tag',
        outcome: 'rejected',
        sidecar: false,
        examined: 'CreateDate = "2024:06:01 14:30:00"',
        result: null,
        reason: 'lower priority than DateTimeOriginal',
      },
    ]);
  });

  it('formats a detail value that is itself a reason code', () => {
    const [event] = fromEngineTrace([
      {
        rule: 'sidecar.masks-media-tags',
        source: 'sidecar',
        subject: 'DateTimeOriginal',
        outcome: 'rejected',
        reason: 'sidecar-hides-media',
        detail: { rejection: 'unparseable' },
      },
    ]);

    expect(event).toMatchObject({
      sidecar: true,
      reason: 'sidecar value hides the media value (not a date with a time)',
    });
  });

  it('reads the nulls of an Immich response', () => {
    const [event] = fromEngineTrace([
      {
        rule: 'zone.coordinates',
        source: null,
        subject: 'GPSLatitude,GPSLongitude',
        value: null,
        outcome: 'selected',
        reason: null,
        detail: null,
        result: 'Asia/Tokyo',
      },
    ]);

    expect(event).toEqual({
      rule: 'zone.coordinates',
      title: 'Time zone from GPS coordinates',
      outcome: 'selected',
      sidecar: false,
      examined: 'GPSLatitude,GPSLongitude',
      result: 'Asia/Tokyo',
      reason: null,
    });
  });

  type ExplainCase = {
    name: string;
    rule: string;
    reason?: string;
    detail: Record<string, string | number>;
    expected: string;
  };

  it.each<ExplainCase>([
    {
      name: 'leaves the score to the result card',
      rule: 'confidence.date',
      reason: 'date-from-create-tag',
      detail: { score: 72 },
      expected: 'The date comes from a creation date, not the capture time.',
    },
    {
      name: 'names the evidence that confirms the result',
      rule: 'confidence.time-zone',
      detail: { score: 99, agree: 'utc-clock' },
      expected: 'Confirmed by UTC time.',
    },
    {
      name: 'names the evidence that contradicts the result',
      rule: 'confidence.time-zone',
      reason: 'zone-contradicted',
      detail: { score: 41, reasons: 'zone-from-location,zone-contradicted', disagree: 'explicit,maker-note' },
      expected:
        'Other evidence in the file points to a different time zone. Contradicted by offset tag, camera setting.',
    },
    {
      name: 'shows an unknown evidence kind by its code',
      rule: 'confidence.date',
      detail: { score: 95, agree: 'original,brand-new-kind' },
      expected: 'Confirmed by capture date, brand-new-kind.',
    },
    {
      name: 'leaves a reason without evidence as it is',
      rule: 'date.first-valid-tag',
      reason: 'lower-priority',
      detail: { tag: 'DateTimeOriginal' },
      expected: 'lower priority than DateTimeOriginal',
    },
  ])('$name', ({ rule, reason, detail, expected }) => {
    const [event] = fromEngineTrace([{ rule, subject: 'date', outcome: 'selected', reason, detail }]);

    expect(event.reason).toBe(expected);
  });

  it('shows unknown rules and reasons by their codes', () => {
    const [event] = fromEngineTrace([
      { rule: 'zone.from-the-future', subject: 'Tag', outcome: 'rejected', reason: 'brand-new-reason' },
    ]);

    expect(event).toMatchObject({ title: null, reason: 'brand-new-reason' });
  });
});

describe(buildTimeline.name, () => {
  const events = fromEngineTrace([
    { rule: 'zone.offset-tag', subject: 'OffsetTimeOriginal', outcome: 'not-applicable', reason: 'no-zone-tag' },
    { rule: 'date.first-valid-tag', subject: 'DateTimeOriginal', outcome: 'selected' },
    { rule: 'date.first-valid-tag', subject: 'CreateDate', outcome: 'rejected', reason: 'lower-priority' },
    { rule: 'date.filename', subject: 'FileName', outcome: 'not-applicable', reason: 'date-tag-selected' },
  ]);

  it('hides skipped steps and counts them', () => {
    const timeline = buildTimeline(events, { showSkipped: false });

    expect(timeline.skippedCount).toBe(2);
    expect(timeline.steps.map(({ rule, outcome, events }) => [rule, outcome, events.length])).toEqual([
      ['date.first-valid-tag', 'selected', 2],
    ]);
  });

  it('shows skipped steps when asked', () => {
    const timeline = buildTimeline(events, { showSkipped: true });

    expect(timeline.steps.map(({ rule, outcome }) => [rule, outcome])).toEqual([
      ['zone.offset-tag', 'not-applicable'],
      ['date.first-valid-tag', 'selected'],
      ['date.filename', 'not-applicable'],
    ]);
  });

  it('marks a step rejected when no event was selected', () => {
    const timeline = buildTimeline(
      fromEngineTrace([
        { rule: 'zone.coordinates', subject: 'GPSLatitude', outcome: 'not-applicable' },
        { rule: 'zone.coordinates', subject: 'GPSLongitude', outcome: 'rejected' },
      ]),
      { showSkipped: false },
    );

    expect(timeline.steps.map(({ outcome, events }) => [outcome, events.length])).toEqual([['rejected', 1]]);
  });
});
