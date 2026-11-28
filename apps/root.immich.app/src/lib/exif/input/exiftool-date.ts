import { DateTime } from 'luxon';

const formats = [
  'yyyy:MM:dd HH:mm:ss.SSSZZ',
  'yyyy:MM:dd HH:mm:ssZZ',
  'yyyy:MM:dd HH:mm:ss.SSS',
  'yyyy:MM:dd HH:mm:ss',
];

export const parseExifToolDate = (value: unknown) => {
  if (typeof value !== 'string') {
    return;
  }

  const text = value.trim().replace(/Z$/, '+00:00');
  for (const format of formats) {
    const parsed = DateTime.fromFormat(text, format, { zone: 'utc' });
    if (parsed.isValid) {
      return parsed.toJSDate();
    }
  }
};
