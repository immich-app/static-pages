import { DateEvidence, RuleId, TraceReason, ZoneEvidence } from '@immich/exif';
import { describe, expect, it } from 'vitest';
import { evidenceLabels, reasonMessages, ruleTitles } from './texts';

describe('texts', () => {
  it.each(Object.values(RuleId))('has a title for the rule %s', (rule) => {
    expect(ruleTitles[rule]).toBeTypeOf('string');
  });

  it.each(Object.values(TraceReason))('has a message for the reason %s', (reason) => {
    expect(reasonMessages[reason]).toBeTypeOf('string');
  });

  it.each([...Object.values(ZoneEvidence), ...Object.values(DateEvidence)])(
    'has a label for the evidence %s',
    (kind) => {
      expect(evidenceLabels[kind]).toBeTypeOf('string');
    },
  );
});
