export const findFirst = <T, R>(items: readonly T[], find: (item: T) => R | undefined) => {
  for (const item of items) {
    const result = find(item);
    if (result !== undefined) {
      return result;
    }
  }
};
