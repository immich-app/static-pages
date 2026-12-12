export const IMAGES = {
  server: (version: string) => `ghcr.io/immich-app/immich-server:${version}`,
  machineLearning: (version: string) => `ghcr.io/immich-app/immich-machine-learning:${version}`,
  redis: 'docker.io/valkey/valkey:9@sha256:169567d6288e5f08aa141847c0c3e0864a32e727682ca6f052a20567c7103ef8',
  database:
    'ghcr.io/immich-app/postgres:19-vectorchord1.5.0@sha256:45a7a4fc8ec1c4a4ef03c2049c03abcb8ca19a06d37f5c8525750f42bf9e8e98',
};
