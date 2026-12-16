export const IMAGES = {
  server: (version: string) => `ghcr.io/immich-app/immich-server:${version}`,
  machineLearning: (version: string) => `ghcr.io/immich-app/immich-machine-learning:${version}`,
  redis: 'docker.io/valkey/valkey:9@sha256:169567d6288e5f08aa141847c0c3e0864a32e727682ca6f052a20567c7103ef8',
  database:
    'ghcr.io/immich-app/postgres:14-vectorchord0.4.3-pgvectors0.2.0@sha256:bcf63357191b76a916ae5eb93464d65c07511da41e3bf7a8416db519b40b1c23',
};
