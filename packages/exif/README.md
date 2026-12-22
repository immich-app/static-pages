# @immich/exif

Turns raw ExifTool output into the values Immich stores: the date-time engine (`resolveDateTime`) and the tag helpers the server's metadata extraction uses (orientation, dimensions, motion photos, face regions, keywords, lens).

Pure TypeScript on luxon and zod. It imports no Node built-ins, so the same build runs in the Immich server and in the browser in the [Datetime Analyzer](https://immich.app/tools/datetime-analyzer). Anything that needs I/O, such as looking up a time zone from coordinates, is passed in.

## Install

```sh
pnpm add @immich/exif
```

Import only from the package entry: `import { resolveDateTime } from '@immich/exif'`.

## `resolveDateTime`

```ts
import { resolveDateTime } from '@immich/exif';
import geotz from 'geo-tz';

const result = resolveDateTime({
  tags,
  sidecarTags,
  fileName: 'IMG_20240101_120000.jpg',
  file: { createdAt, modifiedAt, birthtime },
  lookupTimeZone: (latitude, longitude) => geotz.find(latitude, longitude)[0],
  now: new Date(),
});
```

### Input (`DateTimeInput`)

| Field            | Meaning                                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------------------- |
| `tags`           | ExifTool JSON for the file, as read with Immich's arguments (`-json -n` style values, no group prefix). |
| `sidecarTags`    | The same for the XMP sidecar, when there is one. Sidecar dates and zones win over the media.            |
| `fileName`       | Original file name. Camera and phone names carry a date the engine can fall back on.                    |
| `file`           | File system times. Used when no tag or file name has a date.                                            |
| `lookupTimeZone` | Coordinates to an IANA zone name, or `undefined`. Called whenever the file has a valid GPS position.    |
| `now`            | Optional. A date in the file name later than this is ignored.                                           |

`pickDateTimeEvidence(tags)` keeps only the tags the engine reads. Immich stores that subset per asset so it can re-run the engine later without the file; `isDateTimeEvidenceTag(tag)` answers the same question for one tag. `isDateOrZoneTag(tag)` narrows that to the tags whose own value is a date, a time or a zone, as opposed to supporting evidence such as `Make`, `MIMEType` or `GPSLatitude`.

### Output (`DateTimeResult`)

| Field                       | Meaning                                                                                                                   |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `dateTimeOriginal`          | The instant the photo or video was taken.                                                                                 |
| `localDateTime`             | The wall clock time where it was taken, as a UTC `Date`. This is what the timeline groups by.                             |
| `timeZone`                  | IANA name (`Europe/Berlin`), fixed offset (`UTC+2`), or `null` when no zone could be found.                               |
| `timeZoneSource`            | Id of the rule that chose the zone.                                                                                       |
| `tag`                       | The tag the date came from, or `null` when it came from the file name or file times.                                      |
| `precision`                 | `{ time, zone }`: how much of the date the tag held (`date` to `subsecond`) and its own zone (`none`, `offset`, `named`). |
| `dateConfidence`            | `high`, `medium` or `low`: how much the date can be trusted. See Confidence below.                                        |
| `dateConfidenceScore`       | The score behind `dateConfidence`, 0 to 100.                                                                              |
| `dateConfidenceReasons`     | Why the date is not `high` (`TraceReason` codes); empty when it is.                                                       |
| `timeZoneConfidence`        | `high`, `medium`, `low` or `none` (no zone).                                                                              |
| `timeZoneConfidenceScore`   | The score behind `timeZoneConfidence`, 0 to 100 (0 without a zone).                                                       |
| `timeZoneConfidenceReasons` | Why the zone is not `high`; empty when it is.                                                                             |
| `trace`                     | Every rule's decision, in order. See below.                                                                               |

### Trace

Each `RuleEvent` records one decision: `rule` (a `RuleId` such as `zone.offset-tag`), `outcome` (`selected`, `rejected` or `not-applicable`), the `source` (media or sidecar), the `subject` it looked at (a tag, the zone, the file name), the `value` it read, a `reason` (`TraceReason`) and `result`. The trace answers "why did this asset get this date": Immich returns it from `GET /assets/:id/date-time`, and the Datetime Analyzer renders it.

Every zone rule runs for every file. The first zone a source finds is `selected`; a zone a later rule finds is `not-applicable` with `lower-priority`, the zone in `result` and the winning tag in `detail.tag`. The confidence events (`confidence.date`, `confidence.time-zone`) carry the `score` and the `agree` and `disagree` kinds in `detail`.

## Confidence

The `Assess` phase rates the result after it is decided; it never changes the date or the zone.

Each zone rule that finds a zone adds a candidate of its evidence kind; the first candidate of a source is the one used. The date tags of the selected source are candidates the same way. The chosen value's kind sets the starting score, every other kind votes once (it agrees when any of its candidates agrees with the chosen value, otherwise it disagrees), and a kind at or below 50 never votes:

`score = 100 × sigmoid(logit(own) + Σ logit(agreeing) − Σ logit(disagreeing)) × Π ceiling`, with `logit(r) = ln(r / (100 − r))`.

| Zone kind       | Rules                                                                   | Reliability | Reason when not `high` |
| --------------- | ----------------------------------------------------------------------- | ----------- | ---------------------- |
| `immich`        | `zone.immich-sidecar`                                                   | 100         |                        |
| `explicit`      | `zone.offset-tag`, `zone.datestamp-offset`                              | 91          |                        |
| `utc-clock`     | GPS, UTC, `TimeStamp`, video container and Pixel file name clock deltas | 89          | `zone-from-utc-clock`  |
| `maker-note`    | `zone.maker-note`                                                       | 86          | `zone-from-maker-note` |
| `location`      | `zone.geolocation-time-zone`, `zone.coordinates`                        | 78          | `zone-from-location`   |
| `utc-suffix`    | `zone.explicit-utc-suffix` (a fallback choice, never a candidate)       | 70          | `zone-from-utc-suffix` |
| `file-time`     | `zone.filename-file-time-delta`                                         | 65          | `zone-from-file-time`  |
| `video-default` | `zone.video-default-utc`                                                | 50          | `zone-video-default`   |

| Date kind   | Tags                                          | Reliability | Reason when not `high` |
| ----------- | --------------------------------------------- | ----------- | ---------------------- |
| `original`  | `DateTimeOriginal`, `SubSecDateTimeOriginal`  | 92          |                        |
| `create`    | create dates, including video container dates | 75          | `date-from-create-tag` |
| `file-name` | a date in the file name (never a voter)       | 75          | `date-from-file-name`  |
| `other`     | weak tags (GPS date, PNG creation time, IPTC) | 58          | `date-from-weak-tag`   |
| `file-time` | file system times                             | 40          | `date-from-file-time`  |

The level is a band over the score: `high` from 90, `medium` from 60, `low` below; a zone is `none` when there is none. A date's score is also multiplied by a ceiling for each doubt: a date-only value (`date-only`, 85%), a camera reset date such as 1 January 00:0x or before 1990 (`sentinel-date`, 40%), and a mux date a re-encoder (HandBrake, mkvmerge) wrote at the file's modify time (`re-encoded-date`, 40%). Reasons are empty at `high`; otherwise they list the chosen kind's reason, the doubts, and `zone-contradicted` or `date-contradicted` when any kind disagrees. A capture tag disagrees beyond the 5 minute gate unless the difference is a whole zone offset.

The reliabilities are a prior chosen to reproduce the previous levels on the fixtures. They are meant to be calibrated against a labelled corpus.

The engine is an ordered list of rules (`src/date-time/rules.ts`), grouped into phases: `InferZone`, `ApplySidecar`, `SelectDate`, `ChooseZone`, `Resolve`, `Check`, `FallBack`, `Assess`. Each rule gets the current state and returns trace events plus changes to that state. The first rule to set a value usually wins, so position in the list is priority.

To add a rule:

1. Add its id to `RuleId` in `src/enum.ts`, and any new reason to `TraceReason`.
2. Write it in the matching `*.rule.ts` file under `src/date-time/rules/` with `defineRule` (or `defineSelectedDateRule` when it needs a selected date), returning `rule.selected(...)`, `rule.rejected(...)` or `rule.notApplicable(...)`. A zone rule uses `defineZoneRule({ id, evidence })`, declares its `ZoneEvidence` kind, and returns the zone it found or the reason it found none.
3. Put it in the right phase in `src/date-time/rules.ts`.
4. If it reads a tag the engine did not read before, add the tag's preparer in `src/date-time/prepared-tags.ts`; that list also decides what `pickDateTimeEvidence` keeps.
5. Add a spec under `test/` for the reported case, and a real file to `test/fixtures/date-time.jsonl` when one exists. `test/date-time-fixtures.spec.ts` fails for any rule no fixture depends on.

## Tests

```sh
pnpm --filter @immich/exif test
```

`test/fixtures/date-time.jsonl` holds real files (tags already reduced to evidence, coordinates rounded) with the expected result and trace events.

The Immich server repository runs every metadata fixture through its extraction and compares against a snapshot, so a release that changes a result shows up there when the dependency is bumped.

## Releases

Releases are cut by release-please from conventional commits on `main` (`feat(exif): ...`, `fix(exif): ...`). Merging the release PR it opens tags `exif-vX.Y.Z` and the publish workflow pushes the package to npm. Immich then bumps `@immich/exif` in `server/package.json`.
