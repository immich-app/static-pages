---
authors: [Immich Team]
coverAlt: 'The Immich + FUTO Backups team (back row: Zack, Paul, Antoine, Andy,
  Mert. front row: Adam, Daniel, Jason, Ganka, Alex. missing: Boet, Shakil, and
  the forever-intern Brandon)'
coverHeight: 1728
coverSrcset:
  https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/8bc4072e6b0d6d1fe8911d049a4b2ad6-720.avif
  720w,
  https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/8bc4072e6b0d6d1fe8911d049a4b2ad6-1080.avif
  1080w,
  https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/8bc4072e6b0d6d1fe8911d049a4b2ad6-1440.avif
  1440w,
  https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/8bc4072e6b0d6d1fe8911d049a4b2ad6-2160.avif
  2160w
coverUrl: https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/8bc4072e6b0d6d1fe8911d049a4b2ad6-2160.avif
coverWidth: 2160
description: A review of the major milestones accomplished in 2026.
id: 7f45e30c-37b5-4ea5-ae0d-1c729f892f1f
publishedAt: 2026-12-22
slug: 2026-year-in-review
title: 2026 - A year in review
---

Hello everyone!

It's that time of year again. As we approach the holidays, we wanted to take a moment to look back at the past year with all of you. We are now about two and a half years into being FUTOnians, and we are still incredibly grateful to work on something we love, every single day. It’s been a busy year for the team, but we’re proud of everything we’ve been able to do.

In no particular order, here are some of the highlights from 2026:

- Non-destructive editing, on web and mobile<Markdown.Image src="https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/8aebd4c364259be587392ed4ef41f2d8-2160.avif" srcset="https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/8aebd4c364259be587392ed4ef41f2d8-720.avif 720w, https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/8aebd4c364259be587392ed4ef41f2d8-1080.avif 1080w, https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/8aebd4c364259be587392ed4ef41f2d8-1440.avif 1440w, https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/8aebd4c364259be587392ed4ef41f2d8-2160.avif 2160w" width="2160" height="1131" alt="Crop a picture of a bird" />
- Free Up Space on mobile
- Backup and restore your database from the web UI
- A visual refresh across all platforms
- Integrity checks
- HTTP Live Streaming (HLS) and real-time video transcoding (preview)
- A new video player for web
- "Recently added" page
- Map side panel and "view assets in map viewport"
- Shared link presets and slugs
- Search API v2 and a redesigned search experience<Markdown.Image src="https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/4828823b6d10385a39ef6f090617658e-1040.avif" srcset="https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/4828823b6d10385a39ef6f090617658e-720.avif 720w, https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/4828823b6d10385a39ef6f090617658e-1040.avif 1040w" width="1040" height="605" alt="The new search UI showing both basic quick-access filters as well as an expanded advanced section" />
- Dedicated memories page and birthday memories
- Person sharing and shared people management
- Tag renaming and bulk tag editing
- Slideshow, OCR, and upload directly to an album on mobile
- Open photos in Immich as a gallery on Android
- Higher-quality thumbnails and previews, plus HDR previews
- Machine learning performance and accuracy improvements, and new OCR models
- Passkeys
- Workflows & plugins<Markdown.Image src="https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/f40320ebe94b1dc47b304b6acdd3f9db-1412.avif" srcset="https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/f40320ebe94b1dc47b304b6acdd3f9db-720.avif 720w, https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/f40320ebe94b1dc47b304b6acdd3f9db-1080.avif 1080w, https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/f40320ebe94b1dc47b304b6acdd3f9db-1412.avif 1412w" width="1412" height="2016" alt="The workflow editor showing an example workflow " />
- Apprise notifications
- Better library scanning
- ...and much more

## Beyond the app

Looking back over the year, it turns out we did a decent amount of work _outside_ of the Immich codebase itself:

- **FUTO Backups** — FUTO has been building an end-to-end encrypted, cloud-hosted backup service. After a survey in March, the closed beta launched in November. It is available inside Immich, as a standalone container, and as native Mac and Windows apps. Backups is now in public beta and will launch officially in January. Only $3 for the first 500GB, and $6.50/TB after that! You can find it at <https://backups.futo.cloud/>.
- **Native iOS app** — In November we showed off a prototype of a native iOS app, to make it easier to deliver things like HDR, keep up with platform changes, and fix longstanding accessibility and performance issues. TestFlight builds are coming soon once the code is public.
- **Release branches** — Starting with `v3.2.0`, releases are cut from release branches, with fixes backported automatically using labels. No more code freezes around a release, and it let us ship security patches immediately when the internet was on fire in October (tbh it's been on fire ever since).
- **Docker Compose builder** — <https://immich.app/docker-compose-builder> generates a `docker-compose.yml` tailored to your setup, which you can share or view as a diff.<Markdown.Image src="https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/b9a9a78dbda07f713795e43c8770ebc4-2119.avif" srcset="https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/b9a9a78dbda07f713795e43c8770ebc4-720.avif 720w, https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/b9a9a78dbda07f713795e43c8770ebc4-1080.avif 1080w, https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/b9a9a78dbda07f713795e43c8770ebc4-1440.avif 1440w, https://static.immich.cloud/blog/7f45e30c-37b5-4ea5-ae0d-1c729f892f1f/b9a9a78dbda07f713795e43c8770ebc4-2119.avif 2119w" width="2119" height="1308" alt="Docker Compose Builder tool with options panel and sample docker-compose.yml preview" />
- **awesome.immich.app** — Kept growing with a ton of community projects, from TV clients and smartwatch apps to MCP servers and Nextcloud integrations.
- **New merch** — Kids clothing (for those likely responsible for your library's size) and full-color embroidered logos on <https://immich.store>.
- **Talks** — [Alex presented Immich at FUTO's Don't Be Evil conference](https://www.youtube.com/watch?v=shlKW5T89ks), using Immich itself for the slides.
- **datasets.immich.app** — help us make Immich better by contributing your images and videos to the EXIF dataset.

## Fun Statistics

- Grew from 87,000 stars to \~122,000 stars on GitHub (we crossed 100,000 in May!)
- 2 major releases, 7 minor releases, 38 releases in total
- \~43,000 Discord members and \~71,000 Reddit members
- Crossed the 10,000th commit in May, now at \~12,000 commits of love, sweat, and tears
- \~315 contributors this year, \~265 of them for the first time
- over 3,000 commits to main this year, averaging about 9/day

## Bigger team

This year we welcomed `agg23` and `santoshakil` as mobile developers, and hosted a few summer interns who shipped awesome features and squashed a bunch of bugs before heading back to school.

## Major releases

2025 was all about getting Immich to “stable”. In 2026 we only had 2 major releases with breaking changes: `v3` in July and `v4` in December (mostly driven by PostgreSQL 14 hitting end of life). We hope to continue improving the stability of Immich in 2027, both in terms of usage and maintenance.

## December update

Just two weeks ago most of the team met in Austin, Texas again for the FUTO Christmas party (that's where the cover picture is from). Meeting in person is always great as a completely remote team and we're always having a good time :).

We also just released Immich v4. That release also includes support for FUTO Backups, which launched a public beta. FUTO Backups will officially launch in January, but you can already go and sign up. Until it launches, storage is free and you can transition smoothly into the paid period after that. Check it out at <https://backups.futo.cloud>!

## Hello, 2027!

Looking ahead to 2027, we are excited to continue building Immich into the best self-hosted solution for photo and video management, with new features and services that deliver data sovereignty, privacy, and the peace of mind that comes with self-hosting.

Sneak peek at some of the things we are working on:

- Native iOS app (TestFlight)
- FUTO Backups public launch
- Reverse geocoding (v2)
- Date time parser (v2)

---

None of this would have been possible without our incredible community. Thank you for testing release candidates, for your detailed bug reports, your feature suggestions, and your contributions.

On behalf of the team, we wish you a peaceful and joyful holiday season. We will wind down on GitHub and Discord activity for the rest of the year to recharge, collect more memories, and come back excited in 2027.

As always, if you find the project helpful, you can support us at <https://buy.immich.app/>.
