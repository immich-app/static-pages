export type { Compose as ComposeFile, Service as ComposeService } from '@json-types/compose';

export type YamlPath = (string | number)[];

export type FieldPaths = Record<string, YamlPath[]>;
