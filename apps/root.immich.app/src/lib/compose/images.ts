export const IMAGES = {
  server: (version: string) => `ghcr.io/immich-app/immich-server:${version}`,
  machineLearning: (version: string) => `ghcr.io/immich-app/immich-machine-learning:${version}`,
  redis: 'docker.io/valkey/valkey:9@sha256:1789cb9924bde095461d6d1f4543deefa5929aaff7808a86f4b8f0f275a60b91',
  database:
    'ghcr.io/immich-app/postgres:19-vectorchord1.5.0@sha256:45a7a4fc8ec1c4a4ef03c2049c03abcb8ca19a06d37f5c8525750f42bf9e8e98',
};
