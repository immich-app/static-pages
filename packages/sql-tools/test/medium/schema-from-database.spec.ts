import { sql } from 'kysely';
import { readFile } from 'node:fs/promises';
import { TestDatabase } from 'test/medium/test-database.js';
import { getDirectoryFiles } from 'test/utils.js';
import { afterEach, beforeEach, describe, expect, it, onTestFailed } from 'vitest';

const queries = getDirectoryFiles('test/medium/queries');

describe('schemaFromDatabase', () => {
  let db: TestDatabase;

  beforeEach(async () => {
    db = await TestDatabase.create();
  });

  afterEach(async () => {
    await db.destroy();
  });

  it.each(queries)('%s', async (name, filename) => {
    const bytes = await readFile(filename);
    const query = bytes.toString();

    onTestFailed(() => console.log(`DEBUG: ${filename}\n${db.debug(query)}`));

    await sql.raw(query).execute(db.kysely);
    const schema = await db.schemaFromDatabase();
    expect({ ...schema, databaseName: 'postgres', extensions: [] }).toMatchSnapshot();
  });

  it('should read enum values in their declared order', async () => {
    await sql
      .raw(`CREATE TYPE "enum1" AS ENUM ('c', 'b'); ALTER TYPE "enum1" ADD VALUE 'a' BEFORE 'b';`)
      .execute(db.kysely);

    const schema = await db.schemaFromDatabase();

    expect(schema.enums).toEqual([{ name: 'enum1', values: ['c', 'a', 'b'], synchronize: true }]);
  });
});
