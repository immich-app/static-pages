import { parseZone } from '../parse/zone.js';

export const getNamedZone = (input: unknown) => {
  const zone = parseZone(input);
  return zone?.isUniversal === false ? zone.name : undefined;
};
