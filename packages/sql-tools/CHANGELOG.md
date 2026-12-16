# Changelog

## [0.8.1](https://github.com/immich-app/static-pages/compare/sql-tools-v0.8.0...sql-tools-v0.8.1) (2026-12-07)


### Bug Fixes

* **sql-tools:** read enum values in sort order ([#1049](https://github.com/immich-app/static-pages/issues/1049)) ([a9266c9](https://github.com/immich-app/static-pages/commit/a9266c9cfc08de4acdde932da965de5d69690d7f))

## [0.8.0](https://github.com/immich-app/static-pages/compare/sql-tools-v0.7.1...sql-tools-v0.8.0) (2026-11-26)


### ⚠ BREAKING CHANGES

* **npm:** update dependency postgres to v4 ([#954](https://github.com/immich-app/static-pages/issues/954))

### Features

* **npm:** update dependency postgres to v4 ([#954](https://github.com/immich-app/static-pages/issues/954)) ([26bbe14](https://github.com/immich-app/static-pages/commit/26bbe147d9697ced0966e42dc979780624485910))

## [0.7.1](https://github.com/immich-app/static-pages/compare/sql-tools-v0.7.0...sql-tools-v0.7.1) (2026-11-25)


### Bug Fixes

* **sql-tools:** match pg_depend by classid when reading functions ([#964](https://github.com/immich-app/static-pages/issues/964)) ([4c8ec15](https://github.com/immich-app/static-pages/commit/4c8ec1554b082c9567718513bd43d4b069563854))

## [0.7.0](https://github.com/immich-app/static-pages/compare/sql-tools-v0.6.6...sql-tools-v0.7.0) (2026-11-05)


### Features

* **sql-tools:** option to ignore tables/enums/func by prefix ([#957](https://github.com/immich-app/static-pages/issues/957)) ([819dc8f](https://github.com/immich-app/static-pages/commit/819dc8f9929fc4c5d28f3984f42e41b2fef8a3b5))

## [0.6.6](https://github.com/immich-app/static-pages/compare/sql-tools-v0.6.5...sql-tools-v0.6.6) (2026-10-19)


### Bug Fixes

* **sql-tools:** handle when conditions that reference `OLD` or `NEW` ([#908](https://github.com/immich-app/static-pages/issues/908)) ([40b2d8b](https://github.com/immich-app/static-pages/commit/40b2d8bd4f8d88ad69ba1b26ed99c09d6785cec2))

## [0.6.5](https://github.com/immich-app/static-pages/compare/sql-tools-v0.6.4...sql-tools-v0.6.5) (2026-10-15)


### Bug Fixes

* **deps:** update dependency kysely-postgres-js to v5 ([#850](https://github.com/immich-app/static-pages/issues/850)) ([0bb948e](https://github.com/immich-app/static-pages/commit/0bb948e639581abf57546b8dc55bcdf63f985813))
* **sql-tools:** parse postgres timestamps with a year below 100 ([#892](https://github.com/immich-app/static-pages/issues/892)) ([6e9cb53](https://github.com/immich-app/static-pages/commit/6e9cb531d3cd26b81b02ab050575da62f7c727d3))

## [0.6.4](https://github.com/immich-app/static-pages/compare/sql-tools-v0.6.3...sql-tools-v0.6.4) (2026-09-23)


### Bug Fixes

* **deps:** update dependency kysely-postgres-js to v4 ([#752](https://github.com/immich-app/static-pages/issues/752)) ([85e50ad](https://github.com/immich-app/static-pages/commit/85e50ad423fec14a1f183b91feceb377daeb566e))

## [0.6.3](https://github.com/immich-app/static-pages/compare/sql-tools-v0.6.2...sql-tools-v0.6.3) (2026-08-25)


### Bug Fixes

* build ([#733](https://github.com/immich-app/static-pages/issues/733)) ([561ca1f](https://github.com/immich-app/static-pages/commit/561ca1f76980edfe3d9a13888560eb1e405faff4))

## [0.6.2](https://github.com/immich-app/static-pages/compare/sql-tools-v0.6.1...sql-tools-v0.6.2) (2026-08-25)


### Bug Fixes

* build ([#727](https://github.com/immich-app/static-pages/issues/727)) ([fa2e800](https://github.com/immich-app/static-pages/commit/fa2e800f6e12b19dc059037f184894dd0ff47eb0))

## [0.6.1](https://github.com/immich-app/static-pages/compare/sql-tools-v0.6.0...sql-tools-v0.6.1) (2026-08-19)


### Bug Fixes

* **sql-tools:** force ISO DateStyle on postgres connections ([#719](https://github.com/immich-app/static-pages/issues/719)) ([b91935e](https://github.com/immich-app/static-pages/commit/b91935ed1cf930978bc6a84b5faf87e4eac68735))

## [0.6.0](https://github.com/immich-app/static-pages/compare/sql-tools-v0.5.2...sql-tools-v0.6.0) (2026-08-11)


### ⚠ BREAKING CHANGES

* **sql-tools:** separate runtime and source migration folders ([#687](https://github.com/immich-app/static-pages/issues/687))

### Features

* **sql-tools:** maintain and verify a migration ORDER file ([#688](https://github.com/immich-app/static-pages/issues/688)) ([6d757b3](https://github.com/immich-app/static-pages/commit/6d757b3dfabfaf5662dbacea3418808957dc5379))


### Bug Fixes

* **deps:** update dependency commander to v15 ([#572](https://github.com/immich-app/static-pages/issues/572)) ([7025d2d](https://github.com/immich-app/static-pages/commit/7025d2d09d503cf9cf3e70dca84d77de4bcbe1b0))
* **deps:** update typescript-projects ([#523](https://github.com/immich-app/static-pages/issues/523)) ([d203861](https://github.com/immich-app/static-pages/commit/d203861feb6255a29591617e83b908380a9cf124))
* publish ([#484](https://github.com/immich-app/static-pages/issues/484)) ([ae86d91](https://github.com/immich-app/static-pages/commit/ae86d91734eec38de16479df9a838feacfa7426d))
* **sql-tools:** separate runtime and source migration folders ([#687](https://github.com/immich-app/static-pages/issues/687)) ([942478f](https://github.com/immich-app/static-pages/commit/942478ffb8d62d7a1624bd8e5c0bcd72ddc7dced))

## [0.5.2](https://github.com/immich-app/packages/compare/sql-tools-v0.5.1...sql-tools-v0.5.2) (2026-04-22)


### Bug Fixes

* **sql-tools:** enum arrays ([#82](https://github.com/immich-app/packages/issues/82)) ([346f7a7](https://github.com/immich-app/packages/commit/346f7a78afd20c4f0b769a5d2e0ee0cc105b2142))

## [0.5.1](https://github.com/immich-app/packages/compare/sql-tools-v0.5.0...sql-tools-v0.5.1) (2026-04-21)


### Bug Fixes

* migration by ignoring extra extensions ([#80](https://github.com/immich-app/packages/issues/80)) ([7eacc26](https://github.com/immich-app/packages/commit/7eacc2639c1c62bc77605676a0f5204d6cc0bd74))

## [0.5.0](https://github.com/immich-app/packages/compare/sql-tools-v0.4.2...sql-tools-v0.5.0) (2026-04-21)


### Features

* dependency tracking ([#73](https://github.com/immich-app/packages/issues/73)) ([e779ff8](https://github.com/immich-app/packages/commit/e779ff8d1620310c158e6a4a11c2627f3bfc40f4))
* **sql-tools:** add char and smallint types ([#74](https://github.com/immich-app/packages/issues/74)) ([2998a6c](https://github.com/immich-app/packages/commit/2998a6c4bca4547893fdb678212b3aeabe54752c))


### Bug Fixes

* bugs ([e779ff8](https://github.com/immich-app/packages/commit/e779ff8d1620310c158e6a4a11c2627f3bfc40f4))

## [0.4.2](https://github.com/immich-app/packages/compare/sql-tools-v0.4.1...sql-tools-v0.4.2) (2026-04-02)


### Bug Fixes

* **sql-tools:** migration escaping ([#60](https://github.com/immich-app/packages/issues/60)) ([f3d30d2](https://github.com/immich-app/packages/commit/f3d30d2b2fdad597df0ebe50bed144b753a67d91))

## [0.4.1](https://github.com/immich-app/packages/compare/sql-tools-v0.4.0...sql-tools-v0.4.1) (2026-04-02)


### Bug Fixes

* transform overrides ([#58](https://github.com/immich-app/packages/issues/58)) ([3b29a4c](https://github.com/immich-app/packages/commit/3b29a4c34862df3e85abc89f3269265b8d297f2d))

## [0.4.0](https://github.com/immich-app/packages/compare/sql-tools-v0.3.4...sql-tools-v0.4.0) (2026-04-02)


### Features

* medium tests ([#55](https://github.com/immich-app/packages/issues/55)) ([01ca519](https://github.com/immich-app/packages/commit/01ca519eac7836d2012d26e69d8c7e3c2a8fa810))
* **sql-tools:** more triggers ([#56](https://github.com/immich-app/packages/issues/56)) ([dc7abb1](https://github.com/immich-app/packages/commit/dc7abb12e1d28a67167a3910c6d66c2015801cb0))

## [0.3.4](https://github.com/immich-app/packages/compare/sql-tools-v0.3.3...sql-tools-v0.3.4) (2026-04-01)


### Bug Fixes

* **sql-tools:** do not quote all array values ([#53](https://github.com/immich-app/packages/issues/53)) ([9bdd302](https://github.com/immich-app/packages/commit/9bdd302edfc90c88da9153104fee26afca225c08))

## [0.3.3](https://github.com/immich-app/packages/compare/sql-tools-v0.3.2...sql-tools-v0.3.3) (2026-04-01)


### Bug Fixes

* **sql-tools:** default array with values ([#51](https://github.com/immich-app/packages/issues/51)) ([dca38f8](https://github.com/immich-app/packages/commit/dca38f8223a9217ebad8661cf1c505b91070e237))

## [0.3.2](https://github.com/immich-app/packages/compare/sql-tools-v0.3.1...sql-tools-v0.3.2) (2026-02-26)


### Bug Fixes

* kysely bundling ([#25](https://github.com/immich-app/packages/issues/25)) ([598b030](https://github.com/immich-app/packages/commit/598b0306cc67323f25f499086cad7789c01cc5ed))
* types ([#27](https://github.com/immich-app/packages/issues/27)) ([4de6137](https://github.com/immich-app/packages/commit/4de61377d5611f2e6a038d5f2fe212db043d895d))

## [0.3.1](https://github.com/immich-app/packages/compare/sql-tools-v0.3.0...sql-tools-v0.3.1) (2026-02-26)


### Bug Fixes

* sql tools types and cli ([#23](https://github.com/immich-app/packages/issues/23)) ([d4e68a9](https://github.com/immich-app/packages/commit/d4e68a90de4c0f30d9c201e67a157c4e6f538e7e))

## [0.3.0](https://github.com/immich-app/packages/compare/sql-tools-v0.2.0...sql-tools-v0.3.0) (2026-02-26)


### Features

* sql tools cli ([#18](https://github.com/immich-app/packages/issues/18)) ([200cfb2](https://github.com/immich-app/packages/commit/200cfb2b28b93bc5c1ae537ba783b2b054feb577))
* uuid configuration options ([#20](https://github.com/immich-app/packages/issues/20)) ([683c194](https://github.com/immich-app/packages/commit/683c194704a80c2ba2a9bc032d2aed030bac7a91))
* version-aware migrations ([#22](https://github.com/immich-app/packages/issues/22)) ([bcb38ec](https://github.com/immich-app/packages/commit/bcb38ec0b0ab3d8f48613820a8e04e28b059db2d))

## [0.2.0](https://github.com/immich-app/packages/compare/sql-tools-v0.1.2...sql-tools-v0.2.0) (2026-02-20)


### Features

* postgres connection ([#12](https://github.com/immich-app/packages/issues/12)) ([dd72fd7](https://github.com/immich-app/packages/commit/dd72fd7703ef0edd80cd8c5a596d76eccc4bcb24))

## [0.1.2](https://github.com/immich-app/packages/compare/sql-tools-v0.1.1...sql-tools-v0.1.2) (2026-02-20)


### Bug Fixes

* kysely type ([#10](https://github.com/immich-app/packages/issues/10)) ([2eba666](https://github.com/immich-app/packages/commit/2eba6660d8150aaeb036ec4b3d67c4fc55a3213a))

## [0.1.1](https://github.com/immich-app/packages/compare/sql-tools-v0.1.0...sql-tools-v0.1.1) (2026-02-20)


### Bug Fixes

* sql-tools exports ([#8](https://github.com/immich-app/packages/issues/8)) ([ac070a3](https://github.com/immich-app/packages/commit/ac070a392eed72fe997575b643235f07aa4e5318))

## 0.1.0 (2026-02-20)


### Features

* sql tools ([#2](https://github.com/immich-app/packages/issues/2)) ([63ba60d](https://github.com/immich-app/packages/commit/63ba60dfe9b56137e570644ae8db369e804ea109))
