import geotz from 'geo-tz';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { runRules } from '../src/date-time/engine.js';
import { rules } from '../src/date-time/rules.js';
import {
  Confidence,
  resolveDateTime,
  RuleId,
  type DateTimeInput,
  type DateTimePrecision,
  type DateTimeResult,
  type RawTags,
  type RuleEvent,
  TraceReason,
} from '../src/index.js';

type DateTimeFixture = {
  id: string;
  scenarios: string[];
  evidence: {
    tags: RawTags;
    sidecarTags: RawTags | null;
    fileName: string;
    file: { createdAt: string; modifiedAt: string };
  };
  expected: {
    dateTimeOriginal: string;
    localDateTime: string;
    timeZone: string | null;
    timeZoneSource: string | null;
    tag: string | null;
    precision: DateTimePrecision | null;
    dateConfidence: Confidence;
    dateConfidenceScore: number;
    dateConfidenceReasons: TraceReason[];
    timeZoneConfidence: Confidence;
    timeZoneConfidenceScore: number;
    timeZoneConfidenceReasons: TraceReason[];
    events: RuleEvent[];
  };
};

const fixtures = readFileSync(join(import.meta.dirname, 'fixtures/date-time.jsonl'), 'utf8')
  .trimEnd()
  .split('\n')
  .map((line) => JSON.parse(line) as DateTimeFixture);

const RULES_WITHOUT_REAL_FIXTURE = new Set([
  RuleId.ZoneImmichSidecar,
  RuleId.SidecarMasksMediaTags,
  RuleId.ZoneImmichSidecarMismatch,
  RuleId.ZoneVideoCaptureDelta,
]);

const lookupTimeZone = (latitude: number, longitude: number) => geotz.find(latitude, longitude)[0];

const toInput = ({ evidence }: DateTimeFixture): DateTimeInput => ({
  tags: evidence.tags,
  sidecarTags: evidence.sidecarTags ?? undefined,
  fileName: evidence.fileName,
  file: { createdAt: new Date(evidence.file.createdAt), modifiedAt: new Date(evidence.file.modifiedAt) },
  lookupTimeZone,
});

const toActual = ({ expected }: DateTimeFixture, result: DateTimeResult) => {
  const trace = new Set(result.trace.map((event) => JSON.stringify(event)));
  return {
    dateTimeOriginal: result.dateTimeOriginal.toISOString(),
    localDateTime: result.localDateTime.toISOString(),
    timeZone: result.timeZone,
    timeZoneSource: result.timeZoneSource,
    tag: result.tag,
    precision: result.precision,
    dateConfidence: result.dateConfidence,
    dateConfidenceScore: result.dateConfidenceScore,
    dateConfidenceReasons: result.dateConfidenceReasons,
    timeZoneConfidence: result.timeZoneConfidence,
    timeZoneConfidenceScore: result.timeZoneConfidenceScore,
    timeZoneConfidenceReasons: result.timeZoneConfidenceReasons,
    events: expected.events.filter((event) => trace.has(JSON.stringify(event))),
  };
};

const isUnchanged = (fixture: DateTimeFixture, ruleList: typeof rules) => {
  try {
    const result = runRules(toInput(fixture), ruleList);
    return JSON.stringify(toActual(fixture, result)) === JSON.stringify(fixture.expected);
  } catch {
    return false;
  }
};

describe('date time real file fixtures (characterisation)', () => {
  it.each(fixtures.map((fixture) => ({ name: `${fixture.id} ${fixture.scenarios[0]}`, fixture })))(
    'keeps $name',
    ({ fixture }) => {
      const result = resolveDateTime(toInput(fixture));

      expect(toActual(fixture, result)).toEqual(fixture.expected);
    },
  );

  it.each(rules.map(({ id }) => id).filter((id) => !RULES_WITHOUT_REAL_FIXTURE.has(id)))(
    'changes a fixture without %s',
    (id) => {
      const withoutRule = rules.filter((rule) => rule.id !== id);

      expect(fixtures.some((fixture) => !isUnchanged(fixture, withoutRule))).toBe(true);
    },
  );
});
