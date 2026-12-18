import { Constants } from '#lib/exif/constants.js';
import { FileKind } from '#lib/exif/enums.js';

export const toFileKind = (fileType: string | null) =>
  Constants.FileKinds.find(({ prefix }) => fileType?.startsWith(prefix))?.kind ?? FileKind.File;
