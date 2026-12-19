import type { KeywordTags } from './types.js';

export const getTagList = (exifTags: KeywordTags): string[] => {
  let tags: string[];
  if (exifTags.TagsList) {
    tags = exifTags.TagsList.map(String);
  } else if (exifTags.HierarchicalSubject) {
    tags = exifTags.HierarchicalSubject.map((tag) =>
      typeof tag === 'number'
        ? String(tag)
        : tag
            .split('|')
            .map((part) => part.replaceAll('/', '|'))
            .join('/'),
    );
  } else if (exifTags.Keywords) {
    let keywords = exifTags.Keywords;
    if (!Array.isArray(keywords)) {
      keywords = [keywords];
    }
    tags = keywords.map(String);
  } else {
    tags = [];
  }
  return tags;
};
