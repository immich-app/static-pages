export type Person = { id: string; name: string };

const people: Person[] = [
  'Ada Lovelace',
  'Alan Turing',
  'Barbara Liskov',
  'Dennis Ritchie',
  'Donald Knuth',
  'Edsger Dijkstra',
  'Grace Hopper',
  'Ken Thompson',
  'Linus Torvalds',
  'Margaret Hamilton',
  'Radia Perlman',
  'Tim Berners-Lee',
].map((name, index) => ({ id: String(index + 1), name }));

const responseTime = 400;
const pageSize = 5;

export const searchPeople = (name: string, { signal }: { signal: AbortSignal }) => {
  const { promise, resolve, reject } = Promise.withResolvers<Person[]>();
  const matches = people.filter((person) => person.name.toLowerCase().includes(name.toLowerCase()));
  const timer = setTimeout(() => resolve(matches.slice(0, pageSize)), responseTime);

  signal.addEventListener('abort', () => {
    clearTimeout(timer);
    reject(signal.reason);
  });

  return promise;
};
