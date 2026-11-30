---
authors: [Immich Team]
coverAlt: An Elk
coverAttribution: Photo by Zack
coverHeight: 1440
coverSrcset:
  https://static.immich.cloud/blog/a99a018d-b0d2-4dc1-998a-a49413587e8b/da645d5c450f47f7dd5fe3acb7894b79-720.avif
  720w,
  https://static.immich.cloud/blog/a99a018d-b0d2-4dc1-998a-a49413587e8b/da645d5c450f47f7dd5fe3acb7894b79-1080.avif
  1080w,
  https://static.immich.cloud/blog/a99a018d-b0d2-4dc1-998a-a49413587e8b/da645d5c450f47f7dd5fe3acb7894b79-1440.avif
  1440w,
  https://static.immich.cloud/blog/a99a018d-b0d2-4dc1-998a-a49413587e8b/da645d5c450f47f7dd5fe3acb7894b79-2160.avif
  2160w
coverUrl: https://static.immich.cloud/blog/a99a018d-b0d2-4dc1-998a-a49413587e8b/da645d5c450f47f7dd5fe3acb7894b79-2160.avif
coverWidth: 2160
description: A recap of November, 2026, including an update on upcoming
  features, releases, developer updates, and more.
id: a99a018d-b0d2-4dc1-998a-a49413587e8b
publishedAt: 2026-11-30
slug: 2026-november-recap
title: November recap
type: recap
---

Hello everyone!

To everyone who celebrated, we hope you had a great Thanksgiving! The holiday season is upon us; an excellent time to try out that new self-hosting project you've been eyeing for a while. Also, if you still need a gift for someone; [https://futo.store](https://futo.store/) is a great place to look!

This month we released `v3.4` with some nice workflow improvements as well as support for FUTO Backups (keep reading below!). Besides that, we spent time working on some major refactors for the upcoming `v4` release, and continued our explorations of a new native iOS app.

## FUTO Backups

This month, the team launched its closed beta for the upcoming cloud hosted end-to-end encrypted backup solution. We are very excited to finally let people test it out and provide feedback. And…. so far it's been going great! With 5942 ⅔ invites sent out so far, and about 1k people signed up already, infrastructure can easily keep up (people really do have slow internet LOL) and, minus some UI/UX quirks here and there, the beta testers seem happy too.

FUTO Backups is available directly inside Immich >= `v3.4.0`, as a standalone container to backup anything your heart desires or even as a native Mac application and soon, a Windows application. As a reminder, FUTO will **never** sell your data to anyone, unlike _some people._

You can join the closed beta (100% free during the beta period) with this [invite link](https://backups.futo.cloud/login/invite?code=VE5S72DKDZ) (<https://backups.futo.cloud/login/invite?code=VE5S72DKDZ>), but be quick, places are limited. Pricing is still undisclosed on our side, but we aim to be competitive with Backblaze B2.

## Native iOS

Last week, the team showed off our new native iOS app prototype. Our intention is to make it easier to deliver core features like HDR, stay up to date with platform changes like the iPhone Duo, and fix longstanding issues with accessibility and performance. While not strictly related to making a “native” app, this also gives us the opportunity to re-examine our visual identity and desired UX flows, while adding core functionality like offline support that is non-trivial to retrofit into the existing app. Everything we’re building that is not strictly iOS UI will be integrated into Android as well, so everyone will benefit from this initiative.

<Markdown.Image src="https://static.immich.cloud/blog/a99a018d-b0d2-4dc1-998a-a49413587e8b/df451981ee6d1a9b7b4e8024208f535b-1430.avif" srcset="https://static.immich.cloud/blog/a99a018d-b0d2-4dc1-998a-a49413587e8b/df451981ee6d1a9b7b4e8024208f535b-720.avif 720w, https://static.immich.cloud/blog/a99a018d-b0d2-4dc1-998a-a49413587e8b/df451981ee6d1a9b7b4e8024208f535b-1080.avif 1080w, https://static.immich.cloud/blog/a99a018d-b0d2-4dc1-998a-a49413587e8b/df451981ee6d1a9b7b4e8024208f535b-1430.avif 1430w" width="1430" height="2846" alt="Screenshot of the timeline of the new native iOS app" />

The project is quite early, but we’re seeing promising results already. TestFlight builds will be coming relatively soon to allow you to start testing and giving feedback.

[Learn more and discuss on GitHub](https://github.com/immich-app/immich/discussions/33515)

## Postgres 19

As many of you probably already heard at this point, PostgreSQL 14 has reached its end of life. Immich's recommended version has been pg14 ever since it started, so most instances out there are on a now-outdated version of postgres. While not an immediate issue, it's still bad practice and we do want to migrate people to a modern version.

However, as you can imagine, Immich is used by a lot of people, many of whom aren't super well-versed when it comes to self-hosting. As such, upgrading postgres can be a very daunting task. You need to get a database dump, pick a new version with the correct combinations of extensions, restore that database dump on the new postgres version, possibly resolve conflicts from a slightly corrupted database, and finally start up Immich again.

All of this is anything but simple for non-technical people, and far from an in-place update. But, what if…. you could simply replace your Docker image with something like `19-vectorchord1.1.1-upgrade`, start it up again, and now you're on PostgreSQL 19?

Well, that's exactly what we built this month. Proper instructions for the upgrade will be in the Immich `v4.0.0` release, which we are currently actively working on. If you’re daring, you can find some - very brief - instructions [here](https://github.com/immich-app/base-images/tree/main/postgres#major-upgrade) already.

## Library scanning

We have done some major work on external library scanning this month, and the results are great:

<Markdown.Image src="https://static.immich.cloud/blog/a99a018d-b0d2-4dc1-998a-a49413587e8b/abc50aa5e55c61470e93544d246ed8e6-1692.avif" srcset="https://static.immich.cloud/blog/a99a018d-b0d2-4dc1-998a-a49413587e8b/abc50aa5e55c61470e93544d246ed8e6-720.avif 720w, https://static.immich.cloud/blog/a99a018d-b0d2-4dc1-998a-a49413587e8b/abc50aa5e55c61470e93544d246ed8e6-1080.avif 1080w, https://static.immich.cloud/blog/a99a018d-b0d2-4dc1-998a-a49413587e8b/abc50aa5e55c61470e93544d246ed8e6-1440.avif 1440w, https://static.immich.cloud/blog/a99a018d-b0d2-4dc1-998a-a49413587e8b/abc50aa5e55c61470e93544d246ed8e6-1692.avif 1692w" width="1692" height="778" alt="A chart showing a 12.9x performance increase with 1M assets, 14.1x with 5M assets, and 10M cannot even be scanned on v3.4.2 " />

When re-scanning a library without any changes, we measured an up to 14x performance increase while also lowering memory requirements significantly.

In short, we wrote a custom, Rust based file walking implementation tailored and optimized for Immich use cases. It has better memory management with back pressure, multi-threading, improved error handling, and streaming.

The in-house implementation is published to NPM as `@immich/walkrs`  and the source code is available on GitHub at <https://github.com/immich-app/walkrs>. It will be included in the`v4.0.0` release.

### Background

There had been a few reports from users with LOTS (think millions) of files in external libraries that have mentioned issues with scanning and syncing. It turns out that finding files on disk, importing them into Immich, and then keeping them in sync is something that kind of falls apart at that scale. Each part of the process can be slow: walking the file system, `stat`-ing each file, applying ignore patterns, and doing the set difference algorithm to update/sync the results to postgres.

After trying several different node.js file scanning and walking libraries we decided to write our own, custom implementation in rust. Obviously, it's written in Rust :crab: as there is nothing else that could possibly be as fast or efficient.

With that and some other optimizations within Immich itself, we managed to make rescans about \~10x faster. While testing we couldn’t even import a 10 million asset library because main crashed, running out of memory, but the new library handles it with ease. Test it out and let us know what you think!

## Roadmap update

## Releases

- [v3.4.0](https://github.com/immich-app/immich/releases/tag/v3.4.0) - workflow improvements, JPEG XL support, tags on mobile, security and bug fixes

## Developers update - from the labyrinth

_Our team members' unfiltered thoughts on the good, the bad, and the frustration about the current tasks they are working on._

### @alextran1502

It was great to see a lot of great feedback on the Immich Native iOS post from the community, I miss these type of interactions, especially when the project was just started and getting feedback and input from the community was one of the reason that shape the experience of using Immich. I kinda miss that. We’ve discussed internally to have a dedicated polling site where we ask a bunch of question, with quick answers to understand how the application is being used. It is hard to developing software without a clear understanding how it is being used from our users and customers.

### @jrasm91

I spent quite a bit of time wrapping up my tanstack migration, which I mentioned last month. It replaces a lot of custom caching, background fetching, and preloading code with a standardized library that does those things predictably and consistently. Part of this effort also included a new server-side resource invalidation strategy, making it a lot easier to sync changes to the web, other tags, etc.

<Markdown.Image src="https://static.immich.cloud/blog/a99a018d-b0d2-4dc1-998a-a49413587e8b/cab621e918471fccc3905d471ef339ec-1892.avif" srcset="https://static.immich.cloud/blog/a99a018d-b0d2-4dc1-998a-a49413587e8b/cab621e918471fccc3905d471ef339ec-720.avif 720w, https://static.immich.cloud/blog/a99a018d-b0d2-4dc1-998a-a49413587e8b/cab621e918471fccc3905d471ef339ec-1080.avif 1080w, https://static.immich.cloud/blog/a99a018d-b0d2-4dc1-998a-a49413587e8b/cab621e918471fccc3905d471ef339ec-1440.avif 1440w, https://static.immich.cloud/blog/a99a018d-b0d2-4dc1-998a-a49413587e8b/cab621e918471fccc3905d471ef339ec-1892.avif 1892w" width="1892" height="909" alt="" />

This month I have also gone a bit crazy adding tests to the web app. I've noticed we keep reintroducing the same issues or same types of issues over and over again. I've spent a good portion of the month creating a healthy foundation of functional tests for the web. They run the real all in a real browser and are easy to create.

### @danieldietzler

This month I fixed a fair amount of bugs, and worked through some breaking changes in preparation for v4. I also reviewed a ton of PR so that they can land in v4.

Additionally, we were suffering from compatibility issues with `nestjs-zod` and recent Zod versions, so we decided to build our own Zod => NestJS DTO migrator. Building atop of NestJS 12 and its support for [Standard Schema](https://standardschema.dev/), this became a lot simpler than what the original project had to do. After working on that initially with Jason, I later migrated the package into its dedicated package that's Zod-agnostic and actually supports any Standard Schema compatible library. I think <https://www.npmjs.com/package/@immich/nestjs-standard-schema> could close a gap some projects might have had to deal with in the past, too.

Lastly, I also finally started making use of the metadata asset samples we've been collecting over at [https://datasets.immich.app](https://datasets.immich.app.). We now have metadata extraction regression tests for a representative subset of all assets we've selected so far. Hopefully, this is going to prevent re-introducing old bugs and give us some more confidence in merging exiftool updates.

## Next month

Well, that's it for this month. Next month we plan to release `v4.0.0`! Most of the team are also flying out to Austin for the FUTO Christmas party, which is going to be fun.

As always, if you find the project helpful, you can support us at <https://buy.immich.app/>.
