import { RuleId, TraceReason } from '@immich/exif';
import { describe, expect, it } from 'vitest';
import { reasonMessages, ruleTitles } from './texts';

describe('texts', () => {
  it.each(Object.values(RuleId))('has a title for the rule %s', (rule) => {
    expect(ruleTitles[rule]).toBeTypeOf('string');
  });

  it.each(Object.values(TraceReason))('has a message for the reason %s', (reason) => {
    expect(reasonMessages[reason]).toBeTypeOf('string');
  });
});
