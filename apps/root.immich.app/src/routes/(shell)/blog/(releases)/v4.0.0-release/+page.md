---
authors: [Immich Team]
description: Release notes for v4.0.0 — passkeys, apprise notifications, FUTO
  Backups, HDR previews, and more!
id: a7e38610-1f15-4902-84ad-d98c89cb905c
publishedAt: 2026-12-17
slug: v4.0.0-release
title: Release v4.0.0
type: release
---

<script>

  import { Button } from '@immich/ui';

</script>

Welcome to Immich `v4.0.0`!

At the end of the year, we're back with one last major version of Immich: `v4.0.0`! 🎉 Not only that, FUTO Backups has also entered its public beta, you'll find it in Immich `v4.0.0`. Please give it a try and let us know how it goes and where we can improve (we are exceedingly good at hearing and acting on feedback)! For support, please join the Immich Discord and head to #backups-general.

We wish everyone a great holiday season and to those who celebrate; have a nice Christmas! The Immich team is also going to slow down with development now. Expect us to be back with even more energy in the new year!

## Breaking changes

This release includes several breaking changes; read the full migration guide [here](/blog/v4-migration). Notably, there is now an easy migration path to newer postgres versions. We encourage people to update to pg19.

TODO should we duplicate a snippet from the migration guide here?

---

<Button fullWidth color="secondary" href="/blog/v4-migration">Migration guide</Button>

---

## Highlights

- FUTO Backups
- Passkeys
- Notifications with Apprise
- System config as environment variables
- HDR preview images
- Bulk updating tags (web)
- Security and performance improvements

\\

## What's Changed

### 🚨 Breaking Changes

- fix!: strict birthdate validation by @danieldietzler in <https://github.com/immich-app/immich/pull/33250>
- fix(server): default shared links to not allow uploads by @bo0tzz in <https://github.com/immich-app/immich/pull/32622>
- fix(server): mark jobs as failed when handler throws (#32815) by @tech00exploere in <https://github.com/immich-app/immich/pull/32860>
- feat!: nullable empty string fields by @jrasm91 in <https://github.com/immich-app/immich/pull/33520>
- chore(server)!: remove deprecated items by @danieldietzler in <https://github.com/immich-app/immich/pull/33591>
- fix(server)!: only accept form bodies on endpoints that need them by @bo0tzz in <https://github.com/immich-app/immich/pull/33705>
- feat(server)!: layered config sources by @jrasm91 in <https://github.com/immich-app/immich/pull/33633>
- chore!: make PATCH the default in the sdk for updateAdminConfig by @danieldietzler in <https://github.com/immich-app/immich/pull/33780>
- feat(server)!: enable helmet by default by @bo0tzz in <https://github.com/immich-app/immich/pull/33837>

### 🔒 Security

- fix(server): reject cross-origin requests that use the session cookie by @bo0tzz in <https://github.com/immich-app/immich/pull/33288>
- fix(server): redact credentials in request logs by @bo0tzz in <https://github.com/immich-app/immich/pull/33682>

### 🚀 Features

- feat(mobile): login with passkey by @santoshakil in <https://github.com/immich-app/immich/pull/32782>
- feat(mobile): avif decoder by @santoshakil in <https://github.com/immich-app/immich/pull/32809>
- feat: filter by GPS coordinates in geolocation utility by @yoshovski in <https://github.com/immich-app/immich/pull/22227>
- feat(server): use libvips directly for HDR previews by @mertalev in <https://github.com/immich-app/immich/pull/33735>
- feat(server): ultra hdr images by @mertalev in <https://github.com/immich-app/immich/pull/33757>
- feat(server): config environment variables by @jrasm91 in <https://github.com/immich-app/immich/pull/33636>
- feat: per-setting config locks by @jrasm91 in <https://github.com/immich-app/immich/pull/33640>
- feat(web): tag bulk update by @jorbrock in <https://github.com/immich-app/immich/pull/28570>
- feat(server): run futo backups across multiple api workers by @nutgood in <https://github.com/immich-app/immich/pull/33820>
- feat: hdr previews for camera raws by @mertalev in <https://github.com/immich-app/immich/pull/33810>
- feat: support pinning albums to top of list by @aweeri in <https://github.com/immich-app/immich/pull/30893>
- feat: Apprise notifications by @caronc in <https://github.com/immich-app/immich/pull/32605>
- feat: unhide FUTO Backups by @nutgood in <https://github.com/immich-app/immich/pull/33864>

### 🌟 Enhancements

- feat(mobile): passkeys page with new passkey by @santoshakil in <https://github.com/immich-app/immich/pull/32781>
- feat(mobile): list passkeys by @santoshakil in <https://github.com/immich-app/immich/pull/32783>
- feat(mobile): rename passkeys by @santoshakil in <https://github.com/immich-app/immich/pull/32784>
- feat(mobile): delete passkeys by @santoshakil in <https://github.com/immich-app/immich/pull/32785>
- feat(server): count finished jobs per queue in telemetry by @kevinpark1217 in <https://github.com/immich-app/immich/pull/33025>
- feat(server): thumbnail effort by @mertalev in <https://github.com/immich-app/immich/pull/33335>
- feat: workflow tag filter children matching by @danieldietzler in <https://github.com/immich-app/immich/pull/33213>
- perf(mobile): leaner thumbnail tiles by @mertalev in <https://github.com/immich-app/immich/pull/33378>
- feat: add 360p thumbnail resolution by @mertalev in <https://github.com/immich-app/immich/pull/33376>
- fix(server): preserve library filenames in downloads by @dkleber89 in <https://github.com/immich-app/immich/pull/32853>
- chore(mobile): remove swipe to delete album by @alextran1502 in <https://github.com/immich-app/immich/pull/33581>
- perf(server): scan libraries with walkrs by @jrasm91 in <https://github.com/immich-app/immich/pull/33527>
- feat(web): add none rating search by @dschodits in <https://github.com/immich-app/immich/pull/33594>
- feat(mobile): passkeys through the server's web page by @santoshakil in <https://github.com/immich-app/immich/pull/33453>
- feat(server): per-property config locks by @jrasm91 in <https://github.com/immich-app/immich/pull/33634>
- feat(ui): show personal storage usage for unlimited quotas by @0xshuzo in <https://github.com/immich-app/immich/pull/31888>
- feat(server): keyset cursor pagination by @timonrieger in <https://github.com/immich-app/immich/pull/32458>
- feat(server): change default to `ViT-B-16-SigLIP2__webli` for new instances by @mertalev in <https://github.com/immich-app/immich/pull/33842>
- feat(server): memory-efficient vector indexing by @mertalev in <https://github.com/immich-app/immich/pull/33836>

### 🐛 Bug fixes

- fix(server): convert to nv12 before hwupload for VAAPI with software decoding by @arno0392 in <https://github.com/immich-app/immich/pull/32474>
- fix(mobile): use the same album sort labels as web by @santoshakil in <https://github.com/immich-app/immich/pull/32822>
- fix(mobile): show view in timeline for photos opened from a deep link by @santoshakil in <https://github.com/immich-app/immich/pull/33001>
- fix(mobile): clear the app's cookies on logout by @santoshakil in <https://github.com/immich-app/immich/pull/32965>
- fix(mobile): delete leftover share files when the app starts by @santoshakil in <https://github.com/immich-app/immich/pull/32989>
- fix(mobile): prevent spam taps in memories viewer by @moepanda in <https://github.com/immich-app/immich/pull/32869>
- fix(mobile): show memories right after the first login by @santoshakil in <https://github.com/immich-app/immich/pull/33030>
- fix(web): search for unknown city by @jrasm91 in <https://github.com/immich-app/immich/pull/33047>
- fix(web): tag navigation from a missing path by @jrasm91 in <https://github.com/immich-app/immich/pull/33052>
- fix(mobile): ignore taps on a button while its action runs by @santoshakil in <https://github.com/immich-app/immich/pull/33029>
- fix(mobile): handle links to locked and trashed photos by @santoshakil in <https://github.com/immich-app/immich/pull/33034>
- fix(mobile): keep the store cache in sync with the db by @santoshakil in <https://github.com/immich-app/immich/pull/32966>
- fix(mobile): align memory ordering with server by @CodeByArnob in <https://github.com/immich-app/immich/pull/33060>
- fix(mobile): don't cache error and redirect answers on android by @santoshakil in <https://github.com/immich-app/immich/pull/33107>
- fix(mobile): don't crash on relative redirects on android by @santoshakil in <https://github.com/immich-app/immich/pull/33196>
- fix(mobile): scroll timeline to the closed photo by @santoshakil in <https://github.com/immich-app/immich/pull/33158>
- fix(server): sync transaction isolation by @mertalev in <https://github.com/immich-app/immich/pull/32820>
- fix(server): respect thumbnail settings for face thumbnails by @mertalev in <https://github.com/immich-app/immich/pull/33333>
- fix(web): setting input label by @jrasm91 in <https://github.com/immich-app/immich/pull/33365>
- fix(server): remove upgrade-insecure-requests from csp by @bo0tzz in <https://github.com/immich-app/immich/pull/33276>
- fix(web): load email template preview from the server by @bo0tzz in <https://github.com/immich-app/immich/pull/33344>
- fix: render storage template previews on the server by @bo0tzz and @danishjoseph in <https://github.com/immich-app/immich/pull/33282>
- fix(web): people thumbnail refresh by @jrasm91 in <https://github.com/immich-app/immich/pull/33361>
- fix(web): person merge suggestion name by @jrasm91 in <https://github.com/immich-app/immich/pull/33368>
- fix(mobile): add background uploads to synced albums by @santoshakil in <https://github.com/immich-app/immich/pull/33162>
- fix(server): remove includeSubDomains from hsts by @bo0tzz in <https://github.com/immich-app/immich/pull/33279>
- fix(mobile): keep assets selected after upload by @santoshakil in <https://github.com/immich-app/immich/pull/33242>
- fix: prometheus exporter listening by @danieldietzler in <https://github.com/immich-app/immich/pull/33480>
- fix(web): pass locale to heatmap start date for weekday alignment by @abdul-karim-mia in <https://github.com/immich-app/immich/pull/33324>
- fix(mobile): keep the newest logs when trimming the app log by @santoshakil in <https://github.com/immich-app/immich/pull/33489>
- fix(mobile): handle server url redirects on login by @santoshakil in <https://github.com/immich-app/immich/pull/33477>
- fix(server): remux fragmented mp4 by @jrasm91 in <https://github.com/immich-app/immich/pull/33502>
- fix(server): keep source timestamps when transcoding VFR video by @alexzeitgeist in <https://github.com/immich-app/immich/pull/31407>
- fix(mobile): skip files the server doesn't accept in backup by @santoshakil in <https://github.com/immich-app/immich/pull/33320>
- fix(mobile): preload only the preview of big neighbor photos by @santoshakil in <https://github.com/immich-app/immich/pull/33481>
- fix(mobile): skip original load when local preview is already full size by @LeLunZ in <https://github.com/immich-app/immich/pull/33513>
- fix(web): keep video settings menu above the controls by @nornewman in <https://github.com/immich-app/immich/pull/33544>
- fix(web): reveal the timeline before focusing the jumped-to asset by @bo0tzz in <https://github.com/immich-app/immich/pull/33543>
- fix(web): ignore timeline top section height while the viewer is open by @bo0tzz in <https://github.com/immich-app/immich/pull/33542>
- fix(web): force focus-visible when jumping to a timeline asset by @bo0tzz in <https://github.com/immich-app/immich/pull/33541>
- fix(mobile): dispose image frames in the photo view by @santoshakil in <https://github.com/immich-app/immich/pull/33584>
- fix(mobile): birthday memory lane order by @alextran1502 in <https://github.com/immich-app/immich/pull/33580>
- fix: add reset sync for mobile OCR reset by @F-Ethan in <https://github.com/immich-app/immich/pull/32812>
- fix(mobile): better scrubber position on iPhone Duo by @alextran1502 in <https://github.com/immich-app/immich/pull/33598>
- fix(server): don't use raw sensor data as embedded preview by @bo0tzz in <https://github.com/immich-app/immich/pull/31831>
- fix(web): allow decimals in workflow number fields without a precision by @m86hussein in <https://github.com/immich-app/immich/pull/33588>
- fix(web): Show the confirmation dialog when closing the editor with the Escape key if there are unsaved changes by @tvangemert in <https://github.com/immich-app/immich/pull/33299>
- fix(server): cross-origin media embeds with helmet enabled by @bo0tzz in <https://github.com/immich-app/immich/pull/33718>
- fix(mobile): use the picked date for time zone offsets by @santoshakil in <https://github.com/immich-app/immich/pull/33596>
- fix(web): remove the Chrome HDR seam workaround by @mertalev in <https://github.com/immich-app/immich/pull/33736>
- fix(server): apply editor rotate/mirror edits to person thumbnails by @Nardann in <https://github.com/immich-app/immich/pull/33270>
- fix(web): crop favicon to match the old behavior by @cevdetch in <https://github.com/immich-app/immich/pull/33467>
- fix(mobile): keep the glide after a pan when animations are disabled by @santoshakil in <https://github.com/immich-app/immich/pull/33768>
- fix(server): face detection on edited previews by @danieldietzler in <https://github.com/immich-app/immich/pull/33778>
- fix(server): order edits by sequence by @danieldietzler in <https://github.com/immich-app/immich/pull/33776>
- fix(mobile): bool selects in generated translations by @santoshakil in <https://github.com/immich-app/immich/pull/33770>
- fix(mobile): decode big originals one at a time on iOS by @santoshakil in <https://github.com/immich-app/immich/pull/33775>
- fix(mobile): memory card image decode size by @LeLunZ in <https://github.com/immich-app/immich/pull/33506>
- fix(web): Fix trackpad zoom/pinch speed by @medienbaecker in <https://github.com/immich-app/immich/pull/33456>
- fix(ml): fetch onnxruntime source from intel's fork by @bo0tzz in <https://github.com/immich-app/immich/pull/33832>
- fix(web): allow selecting OCR text under toolbar by @LauraKotalczyk in <https://github.com/immich-app/immich/pull/33468>
- fix(web): show video control tooltips above the activity buttons by @nornewman in <https://github.com/immich-app/immich/pull/33545>
- fix(web): workflow layout on small screens by @YarosMallorca in <https://github.com/immich-app/immich/pull/33564>
- fix(web): workflow json editor styles with csp by @bo0tzz in <https://github.com/immich-app/immich/pull/33353>
- fix(server): widen video timestamps and bitrates to bigint by @sifferman in <https://github.com/immich-app/immich/pull/33786>
- fix(server): add onConflict method to embeddings insertion by @gregorgombac in <https://github.com/immich-app/immich/pull/33834>
- fix(mobile): wait for the frame before the next big decode by @santoshakil in <https://github.com/immich-app/immich/pull/33830>
- fix(server): use decoder for raw image dimensions by @mertalev in <https://github.com/immich-app/immich/pull/33839>
- fix(web): hide the progress bar stop dot by @nutgood in <https://github.com/immich-app/immich/pull/33866>

### 📚 Documentation

- docs: render the README logo as a non-clickable image by @Master3307 in <https://github.com/immich-app/immich/pull/33547>
- fix(docs): various fixes by @mmomjian in <https://github.com/immich-app/immich/pull/33312>
- fix(docs): sentence case headings, typos and name capitalization by @bo0tzz in <https://github.com/immich-app/immich/pull/33700>
- docs: csp note for custom map styles by @bo0tzz in <https://github.com/immich-app/immich/pull/33413>
- docs: note on restricting the published port behind a reverse proxy by @anupamck in <https://github.com/immich-app/immich/pull/33540>
- docs: layered config by @jrasm91 in <https://github.com/immich-app/immich/pull/33645>

### 🌐 Translations

- chore(web): update translations by @hosted-weblate\[bot] in <https://github.com/immich-app/immich/pull/33351>
- chore(web): update translations by @hosted-weblate\[bot] in <https://github.com/immich-app/immich/pull/33357>

## New Contributors

- @arno0392 made their first contribution in <https://github.com/immich-app/immich/pull/32474>
- @moepanda made their first contribution in <https://github.com/immich-app/immich/pull/32869>
- @kevinpark1217 made their first contribution in <https://github.com/immich-app/immich/pull/33025>
- @CodeByArnob made their first contribution in <https://github.com/immich-app/immich/pull/33060>
- @Master3307 made their first contribution in <https://github.com/immich-app/immich/pull/33135>
- @danishjoseph made their first contribution in <https://github.com/immich-app/immich/pull/33282>
- @dkleber89 made their first contribution in <https://github.com/immich-app/immich/pull/32853>
- @alextyhwang made their first contribution in <https://github.com/immich-app/immich/pull/33232>
- @alexzeitgeist made their first contribution in <https://github.com/immich-app/immich/pull/31407>
- @dschodits made their first contribution in <https://github.com/immich-app/immich/pull/33594>
- @m86hussein made their first contribution in <https://github.com/immich-app/immich/pull/33588>
- @anupamck made their first contribution in <https://github.com/immich-app/immich/pull/33540>
- @Nardann made their first contribution in <https://github.com/immich-app/immich/pull/33270>
- @0xshuzo made their first contribution in <https://github.com/immich-app/immich/pull/31888>
- @LauraKotalczyk made their first contribution in <https://github.com/immich-app/immich/pull/33468>
- @sifferman made their first contribution in <https://github.com/immich-app/immich/pull/33786>
- @gregorgombac made their first contribution in <https://github.com/immich-app/immich/pull/33834>
- @aweeri made their first contribution in <https://github.com/immich-app/immich/pull/30893>
- @caronc made their first contribution in <https://github.com/immich-app/immich/pull/32605>

**Full Changelog**: <https://github.com/immich-app/immich/compare/v3.4.2...v4.0.0-rc.0>
