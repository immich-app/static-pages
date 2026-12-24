---
authors: [Immich Team]
description: How to migrate from Immich v3 to Immich v4, and what breaking
  changes were introduced as part of Immich v4.
id: 7c0fc028-40df-4a92-98b2-b8c40fdfb2e8
publishedAt: 2026-12-17
slug: v4-migration
title: Migrating to v4
type: post
---

:::tip
Looking for the release notes? Read them [here](/blog/v4.0.0-release)

:::

The purpose of this document is to enumerate all the breaking changes that were introduced as part of Immich v4 and provide migration steps when available.

## Upgrading to v4

To upgrade, change `IMMICH_VERSION` in your `.env` file from `v3` to `v4`:

```diff
- IMMICH_VERSION=v3
+ IMMICH_VERSION=v4
```

If you made your `docker-compose.yml` with the [Docker Compose builder](/docker-compose-builder), set **Immich Version Tag** to `v4` there instead and download the new file.

Then pull the new images and restart Immich with `docker compose pull && docker compose up -d`. Read the breaking changes below before you upgrade.

## Breaking changes

This release includes a few breaking changes and deprecations. We are also officially migrating to PostgreSQL 19; while this is not required just yet, we do recommend that you upgrade for the improvements it brings. This post aims to document, explain, and guide users as they upgrade to `v4`. Found something missing? Let us know and we’ll get it fixed.

### PostgreSQL 19

Upgrading right now is optional. We plan to deprecate support for Postgres versions <18 in `v5`, and in a later major release remove support for it.

To upgrade a standard docker compose deployment to Postgres 19, first bring down Immich and Postgres. Then, replace the database container image with its `-upgrade` equivalent for the new version you want to upgrade to (we recommend version 19):

```diff
[...]

  database:
    container_name: immich_postgres
-   image: ghcr.io/immich-app/postgres:14-vectorchord0.4.3-pgvectors0.2.0
+   image: ghcr.io/immich-app/postgres:19-vectorchord1.5.0-upgrade
    environment:
      POSTGRES_PASSWORD: ${DB_PASSWORD}
      POSTGRES_USER: ${DB_USERNAME}
      POSTGRES_DB: ${DB_DATABASE_NAME}
      POSTGRES_INITDB_ARGS: '--data-checksums'
      # Uncomment the DB_STORAGE_TYPE: 'HDD' var if your database isn't stored on SSDs
      # DB_STORAGE_TYPE: 'HDD'
    volumes:
[...]
```

Then start everything again with `docker compose up -d`. Postgres upgrades the database before it starts, so Immich may show connection errors until it finishes. The upgrade has been tested with version 14, 15, 16, 17, and 18 of Postgres.

To know when the upgrade has finished, follow the database logs with `docker compose logs -f database`. A successful upgrade logs these lines, with your old version in place of `14`:

```
[major-upgrade] LOG:  Upgrading PostgreSQL 14 -> 19
[major-upgrade] LOG:  Transferring 14 -> 19
[major-upgrade] LOG:  Committing the new cluster
[major-upgrade] LOG:  Major upgrade 14 -> 19 complete
...
LOG:  database system is ready to accept connections
```

The upgrade drops the vector search indexes, and Immich rebuilds them when it next connects. `docker compose logs immich-server` shows `Reindexed clip_index`, `Reindexed face_index` and `No schema drift detected`. Once Immich is up, check that your photos load and that smart search returns results.

The old database is kept in a `14.bak` folder inside your database folder (`DB_DATA_LOCATION`). To roll back, stop the containers, delete the `19` folder, move the contents of `14.bak` back into the database folder and switch back to the previous image. Once everything looks good, you can delete `14.bak` to free up the space.

Optionally, once the upgrade is complete, switch to the same image without the `-upgrade` suffix. The `-upgrade` image is only needed for the upgrade itself; keeping it is harmless, but it logs a warning on every start.

```diff
  database:
    container_name: immich_postgres
-   image: ghcr.io/immich-app/postgres:19-vectorchord1.5.0-upgrade
+   image: ghcr.io/immich-app/postgres:19-vectorchord1.5.0
```

Then run `docker compose up -d` again.

If you run your database some other way, you can upgrade by [backing up your instance](https://docs.immich.app/administration/backup-and-restore/), then starting the new Postgres version pointed at an empty folder and restoring the backup. If you prefer to upgrade in-place, we recommend [PostgreSQL’s update documentation](https://www.postgresql.org/docs/current/upgrading.html) or your deployment method’s equivalent as a starting point.

---

### Cache directory

We are soon going to use the `/cache` directory inside the immich\_server container. We recommend that all users and third parties start mounting this now. It should be mounted on fast storage, ideally a local SSD. It will contain ephemeral data that can be re-downloaded, but keeping it mounted will prevent unnecessary downloads. The first usage of this is likely going to be reverse geocoding data.

```diff
  immich-server:
    container_name: immich_server
    image: ghcr.io/immich-app/immich-server:${IMMICH_VERSION:-release}
    # extends:
    #   file: hwaccel.transcoding.yml
    #   service: cpu # set to one of [nvenc, quicksync, rkmpp, vaapi, vaapi-wsl] for accelerated transcoding
    volumes:
      # Do not edit the next line. If you want to change the media storage location on your system, edit the value of UPLOAD_LOCATION in the .env file
      - ${UPLOAD_LOCATION}:/data
+     # change the left side to wherever the cache data should be stored
+     - ./cache:/cache
      - /etc/localtime:/etc/localtime:ro

[...]
```

---

### Machine learning v2

The environment variable `MACHINE_LEARNING_MODEL_REVISION` now defaults to `v2`. This means that the Immich ML service has to download new models. Specifically for air-gapped installs, you have to make sure that the new models are present, or temporarily allow the ML container internet access to download the models on its own. If you have reasons to stick to the old models, you can set `MACHINE_LEARNING_MODEL_REVISION=main`. If you do, please let us know what’s holding you back from using `v2`!

---

### Postgres VectorChord extension

The minimum version of VectorChord Immich requires has been bumped to `v0.4`. If you are on an older version, updating should be as simple as using a newer Postgres image.

---

### System config and environment variables

Immich now supports overwriting any admin config setting with an environment variable. They are all prefixed with `IMMICH_CONFIG_` and then follow the path of the setting in its JSON format (cf. the JSON config file).

As part of this, we are also aligning existing environment variables. The following have been deprecated but are still supported by v4.

| Environment variable              | Replacement                              |
| --------------------------------- | ---------------------------------------- |
| `IMMICH_LOG_LEVEL`                | `IMMICH_CONFIG_LOGGING_LEVEL`            |
| `IMMICH_MACHINE_LEARNING_ENABLED` | `IMMICH_CONFIG_MACHINE_LEARNING_ENABLED` |
| `IMMICH_MACHINE_LEARNING_URL`     | `IMMICH_CONFIG_MACHINE_LEARNING_URLS`    |

---

### Layered system config

Immich allows overwriting only specific fields with the optional JSON config file. This used to work by using default values for everything that has not been set in the file.

Now, Immich will look for an overwrite in the database first, and apply that for the setting if present. Further, admins can now change config settings in the web interface while a config file is in use, as long as the setting has not been specified in that file or through an environment variable. If you were relying on the defaults before, you might have old settings in the database that could now become active again.

---

### Mobile

Immich mobile apps on `v2` are not supported by a `v4` server anymore. Update to `v3` or `v4`. Similarly, a `v4` mobile app only supports Immich servers on `v3` or `v4`.

---

### Helmet is enabled by default

As a security hardening measure, `IMMICH_HELMET_FILE` now defaults to `true`, so the server sends the bundled helmet headers (CSP, HSTS, frame and cross-origin policies) unless it is set to `false`.

This is breaking for setups that rely on those headers being absent: custom map styles need their hosts added through a custom helmet file, and embedding the web app in a frame on another origin is blocked. For more information on helmet, read here <https://helmet.js.org>.

---

### Form bodies in requests

Immich used to accept form bodies, and somewhat parse it as JSON. This was never truly intended and came with some security implications, so we've now disabled form body parsing for all endpoints except the ones that explicitly need it. When sending requests, make sure to include `Content-Type: application/json`.

---

### OpenAPI 3.1

We have updated the OpenAPI spec file from version 3.0 to 3.1. This makes it JSON Standard Schema compatible and replaces `nullable` with a union type. For third party generators, you should make sure they're still compatible and produce correct code.

---

### Endpoints

#### `SearchAssetResponseDto`

Search responses now contain a `nextCursor` field.

#### `MetadataSearchDto` / `SmartSearchDto`

 The `page` request field has been deprecated in favor of a `cursor` field. After receiving a `SearchAssetResponseDto`, you can fetch the next page of search results by using its `nextCursor`value as the next request’s `cursor`. Omitting a `cursor` implies requesting the first page.

#### Asset responses / `AssetResponseDto`

Endpoints that return assets have been updated with the following changes:

- The `resized` property has been removed.

#### `AlbumUserParamDto`

`me` is not a valid value for the `userId` field anymore. When you want to remove the own user from an album, the own user id must now be provided, rather than the string `me`.

#### `JobName`

The job `LibraryRemoveAsset` has been renamed to `LibraryOfflineAssets`, since it now trashes assets instead of deleting them.

####  `AssetMediaSize`

The `AssetMediaSize` enum does not include `original` anymore. Use the dedicated original endpoint `assets/:id/original`.

#### `updateAdminConfig` / `PUT /api/admin/config`

The endpoint now also supports `PATCH`. The SDK will migrate to `PATCH` in `v5`. In `v6`, support for `PUT` will be dropped.

#### Creating people / `PersonCreateDto`

The spec already specified the format needs to be `YYYY-MM-DD` but Immich still accepted full ISO datetime stamps, including a time. From now on, Immich will strictly validate birth dates and not accept datetime strings anymore.

#### Passwords for users and shared links

Creating and updating users now requires a non-empty password if provided. Similarly, passwords for shared links also require a non-empty password now.

#### Creating shared links / `SharedLinkCreateDto`

`allowUpload` used to default to `true`, causing shared links to be created with uploading permissions by default. From now on, it defaults to `false`. If a shared link should allow uploading, `allowUpload: true` will need to be explicitly specified.

#### Nullable fields

The following fields now accept `null`. The SDK already types the responses as nullable too, but won't send `null` just yet. In `v5` they will also return `null`. Start updating callers to send `null` instead of empty strings now.

- `UserResponseDto.name`
- `UserResponseDto.profileImagePath`
- `UserAdminResponseDto.name`
- `UserAdminResponseDto.oauthId`
- `UserAdminResponseDto.profileImagePath`
- `UserAdminCreateDto.name`
- `UserAdminCreateDto.password`
- `SessionResponseDto.deviceOS`
- `SessionResponseDto.deviceType`
- `AlbumResponseDto.description`
- `AssetBulkUpdateDto.description`
- `PersonOtherResponseDto.name`
- `PeopleUserResponseDto.name`
- `PeopleUserResponseDto.profileImagePath`
- `PersonResponseDto.name`
- `PersonResponseDto.thumbnailPath`
- `UpdateAssetDto.description`
- `SignUpDto.name`
- `LoginResponseDto.name`
- `LoginResponseDto.profileImagePath`
- `PartnerResponseDto.name`
- `PartnerResponseDto.profileImagePath`
- `PersonCreateDto.name`
- `PeopleUpdateItem.name`
- `PersonUpdateDto.name`
- `SessionCreateDto.deviceOS`
- `SessionCreateDto.deviceType`
- `SessionCreateResponseDto.deviceOS`
- `SessionCreateResponseDto.deviceType`
- `UserUpdateMeDto.name`
