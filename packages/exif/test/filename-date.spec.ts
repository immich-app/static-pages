import { describe, expect, it } from 'vitest';
import { resolveDateTime, type DateTimeInput } from '../src/index.js';

const newInput = (input: Partial<DateTimeInput>): DateTimeInput => ({
  tags: {},
  file: { createdAt: new Date('2026-03-01T00:00:00.000Z'), modifiedAt: new Date('2026-02-01T00:00:00.000Z') },
  now: new Date('2026-11-26T00:00:00.000Z'),
  lookupTimeZone: () => {
    return;
  },
  ...input,
});

const resolve = (input: Partial<DateTimeInput>) => {
  const { dateTimeOriginal, localDateTime, timeZone } = resolveDateTime(newInput(input));
  return { dateTimeOriginal: dateTimeOriginal.toISOString(), localDateTime: localDateTime.toISOString(), timeZone };
};

describe('date.filename', () => {
  it.each([
    ['IMG_20190101_120000.jpg', '2019-01-01T12:00:00.000Z'],
    ['VID_20190101_120000.mp4', '2019-01-01T12:00:00.000Z'],
    ['IMG_20240102_150405123.jpg', '2024-01-02T15:04:05.123Z'],
    ['PANO_20190101_120000.jpg', '2019-01-01T12:00:00.000Z'],
    ['MVIMG_20190101_120000.jpg', '2019-01-01T12:00:00.000Z'],
    ['20190101_120000.jpg', '2019-01-01T12:00:00.000Z'],
    ['20231207_101605_001.jpg', '2023-12-07T10:16:05.000Z'],
    ['Screenshot_20181227-152914.jpg', '2018-12-27T15:29:14.000Z'],
    ['2019-01-01 12.00.00.jpg', '2019-01-01T12:00:00.000Z'],
    ['DJI_20190101120000_0001.jpg', '2019-01-01T12:00:00.000Z'],
    ['IMG-20191120-WA0001.jpg', '2019-11-20T00:00:00.000Z'],
    ['PXL_20231026_210642603.jpg', '2023-10-26T21:06:42.603Z'],
  ])('dates %s', (fileName, expected) => {
    expect(resolve({ fileName })).toEqual({ dateTimeOriginal: expected, localDateTime: expected, timeZone: null });
  });

  it.each([
    ['Screenshot from 2024-01-02 15-04-05.png', '2024-01-02T15:04:05.000Z'],
    ['Screenshot From 2024-01-02 15-04-05.png', '2024-01-02T15:04:05.000Z'],
    ['Screenshot_20240102_150405.png', '2024-01-02T15:04:05.000Z'],
    ['Screenshot_2024-01-02_15-04-05.png', '2024-01-02T15:04:05.000Z'],
    ['ksnip_20240102-150405.png', '2024-01-02T15:04:05.000Z'],
    ['2024-01-02-150405_800x600_scrot.png', '2024-01-02T15:04:05.000Z'],
    ['20240102_15h04m05s_grim.png', '2024-01-02T15:04:05.000Z'],
    ['Screenshot 2024-01-02 15:04:05.png', '2024-01-02T15:04:05.000Z'],
    ['2024-01-02_15-04.png', '2024-01-02T15:04:00.000Z'],
    ['Peek 2024-01-02 15-04.gif', '2024-01-02T15:04:00.000Z'],
    ['Screenshot 2024-01-02 at 3.04.05\u{202F}PM.png', '2024-01-02T15:04:05.000Z'],
    ['Screenshot 2024-01-02 at 3.04.05 PM.png', '2024-01-02T15:04:05.000Z'],
    ['Screen Shot 2019-01-02 at 12.04.05 AM.png', '2019-01-02T00:04:05.000Z'],
    ['Screenshot 2024-01-02 at 15.04.05.png', '2024-01-02T15:04:05.000Z'],
    ['Screenshot 2024-01-02 at 15-04-05 Example Domain.png', '2024-01-02T15:04:05.000Z'],
    ['Screenshot 2024-01-02 150405.png', '2024-01-02T15:04:05.000Z'],
    ['Screenshot_2024-01-02-15-04-05.png', '2024-01-02T15:04:05.000Z'],
    ['Screenshot_2024-01-02-15-04-05-123_com.android.chrome.jpg', '2024-01-02T15:04:05.123Z'],
    ['screen-20240102-150405.mp4', '2024-01-02T15:04:05.000Z'],
    ['2024-01-02 15-04-05.mkv', '2024-01-02T15:04:05.000Z'],
    ['simplescreenrecorder-2024-01-02_15.04.05.mkv', '2024-01-02T15:04:05.000Z'],
  ])('dates the capture tool name %s as local time', (fileName, expected) => {
    expect(resolve({ fileName })).toEqual({ dateTimeOriginal: expected, localDateTime: expected, timeZone: null });
  });

  it.each([
    'download_20240102_150405.jpg',
    'photo_2024-01-02_15-04-05.jpg',
    'mmexport1704207845000.jpg',
    'FB_IMG_1704207845000.jpg',
    'Screenshot (54).png',
    'Screenshot 2026-07-04 at 1.40.29ΓÇ»PM.png',
    '2024-01-02 15-04-05 notes.mkv',
    'IMG_20190230_120000.jpg',
    'IMG_20990101_120000.jpg',
    'IMG_18000101_120000.jpg',
    '120190101_120000.jpg',
    'IMG_20240102_1504051.jpg',
    'IMG_20240102_1504051234.jpg',
    'IMG_1234.jpg',
  ])('does not date %s', (fileName) => {
    expect(resolve({ fileName }).dateTimeOriginal).toBe('2026-02-01T00:00:00.000Z');
  });

  it.each([{ Make: 'samsung' }, { Make: 'google', Model: 'M2012K11AG' }])(
    'does not read a Pixel name from %o as UTC',
    (tags) => {
      expect(resolve({ fileName: 'PXL_20231026_210642603.jpg', tags }).dateTimeOriginal).toBe(
        '2026-02-01T00:00:00.000Z',
      );
    },
  );

  it('reads a Pixel name as UTC when Make and Model are blank', () => {
    const tags = {
      Make: '',
      Model: '',
      DateTimeOriginal: '',
      CreateDate: '',
      OffsetTimeOriginal: '',
      GPSDateTime: ' 00:00:00Z',
    };

    expect(resolve({ fileName: 'PXL_20231026_210642603.MP.jpg', tags }).dateTimeOriginal).toBe(
      '2023-10-26T21:06:42.603Z',
    );
  });

  it('prefers a date tag over the filename', () => {
    const result = resolve({ fileName: 'IMG_20190101_120000.jpg', tags: { DateTimeOriginal: '2020:05:05 05:05:05' } });

    expect(result.dateTimeOriginal).toBe('2020-05-05T05:05:05.000Z');
  });

  it('reports date precision for a WhatsApp name', () => {
    const result = resolveDateTime(newInput({ fileName: 'IMG-20191120-WA0001.jpg' }));

    expect(result.precision).toEqual({ time: 'date', zone: 'none' });
  });

  it('reports minute precision for a flameshot name', () => {
    const result = resolveDateTime(newInput({ fileName: '2024-01-02_15-04.png' }));

    expect(result.precision).toEqual({ time: 'minute', zone: 'none' });
  });

  it('reports subsecond precision for an Android name with milliseconds', () => {
    const result = resolveDateTime(newInput({ fileName: 'IMG_20240102_150405123.jpg' }));

    expect(result.precision).toEqual({ time: 'subsecond', zone: 'none' });
  });
});
