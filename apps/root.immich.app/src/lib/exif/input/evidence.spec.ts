import { describe, expect, it } from 'vitest';
import { isIgnoredDateTag } from './evidence';

describe(isIgnoredDateTag.name, () => {
  it('flags date-like tags the engine does not read', () => {
    expect(isIgnoredDateTag('ProfileDateTime', '2017:07:07 13:22:32')).toBe(true);
    expect(isIgnoredDateTag('HistoryWhen', ['2024-06-02T10:00:00+02:00'])).toBe(true);
    expect(isIgnoredDateTag('FileAccessDate', '2026:11:27 10:00:00+01:00')).toBe(true);
  });

  it('leaves out tags the engine reads, file times and non-dates', () => {
    expect(isIgnoredDateTag('DateTimeOriginal', '2024:06:01 14:30:00')).toBe(false);
    expect(isIgnoredDateTag('FileModifyDate', '2024:06:01 14:31:00+02:00')).toBe(false);
    expect(isIgnoredDateTag('Software', '17.5')).toBe(false);
  });
});
