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

| Field            | Meaning                                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------------------- |
| `tags`           | ExifTool JSON for the file, as read with Immich's arguments (`-json -n` style values, no group prefix).       |
| `sidecarTags`    | The same for the XMP sidecar, when there is one. Sidecar dates and zones win over the media.                  |
| `fileName`       | Original file name. Camera and phone names carry a date the engine can fall back on.                          |
| `file`           | File system times. Used when no tag or file name has a date.                                                  |
| `lookupTimeZone` | Coordinates to an IANA zone name, or `undefined`. Called only when a rule needs the zone at the GPS position. |
| `now`            | Optional. A date in the file name later than this is ignored.                                                 |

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
| `dateConfidenceReasons`     | Why the date is not `high` (`TraceReason` codes); empty when it is.                                                       |
| `timeZoneConfidence`        | `high`, `medium`, `low` or `none` (no zone).                                                                              |
| `timeZoneConfidenceReasons` | Why the zone is not `high`; empty when it is.                                                                             |
| `trace`                     | Every rule's decision, in order. See below.                                                                               |

### Trace

Each `RuleEvent` records one decision: `rule` (a `RuleId` such as `zone.offset-tag`), `outcome` (`selected`, `rejected` or `not-applicable`), the `source` (media or sidecar), the `subject` it looked at (a tag, the zone, the file name), the `value` it read, a `reason` (`TraceReason`) and `result`. The trace answers "why did this asset get this date": Immich returns it from `GET /assets/:id/date-time`, and the Datetime Analyzer renders it.

## Confidence

The `Assess` phase rates the result after it is decided; it never changes the date or the zone. Each reason caps the level (`Constants.Confidence.ReasonLevel`), and the lowest cap wins.

- Date: `high` for `DateTimeOriginal`; `medium` for create dates (incl. video container dates), file names, date-only values, or a capture tag another capture tag disagrees with beyond the 5 minute gate; `low` for file times, weak tags (GPS date, PNG creation time, IPTC), reset dates (1 January 00:0x, before 1990) and mux dates written by a re-encoder (HandBrake, mkvmerge) at the file's modify time.
- Zone: `high` for an offset tag, an offset in the date value, an Immich sidecar zone, or any source an independent one agrees with (offsets, maker note zone, UTC clocks, location); `medium` for a location, UTC clock, maker note or file time zone on its own, or a zone only the location or maker note disagrees with; `low` for the video UTC default or a zone an offset or UTC clock contradicts; `none` without a zone.

The engine is an ordered list of rules (`src/date-time/rules.ts`), grouped into phases: `InferZone`, `ApplySidecar`, `SelectDate`, `ChooseZone`, `Resolve`, `Check`, `FallBack`, `Assess`. Each rule gets the current state and returns trace events plus changes to that state. The first rule to set a value usually wins, so position in the list is priority.

To add a rule:

1. Add its id to `RuleId` in `src/enum.ts`, and any new reason to `TraceReason`.
2. Write it in the matching `*.rule.ts` file under `src/date-time/rules/` with `defineRule` (or `defineSelectedDateRule` when it needs a selected date), returning `rule.selected(...)`, `rule.rejected(...)` or `rule.notApplicable(...)`.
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
