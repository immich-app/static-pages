import { createInputStore, type StorageSource } from './adapters/input-store';
import { loadZoneLookup, type ZoneLookup } from './adapters/zone-lookup';
import { toExampleInputs, type Example } from './examples/examples';
import { runEngine, type LookupReport } from './engines/run';
import type { EngineRun } from './engines/types';
import type { EngineInput } from './input/types';

export type SessionItem = {
  input: EngineInput;
  run: EngineRun;
  lookup: LookupReport;
  addedAt?: Date;
  saveError?: string;
  example?: Pick<Example, 'label' | 'description' | 'kind'>;
};

const toItem = (input: EngineInput, lookup: ZoneLookup): SessionItem => ({ input, ...runEngine(input, lookup) });

export class Session {
  items = $state<SessionItem[]>([]);
  examples = $state<SessionItem[]>([]);
  busy = $state(false);
  error = $state<string | null>(null);
  warnings = $state<string[]>([]);

  #store: ReturnType<typeof createInputStore>;
  #restored?: Promise<void>;

  constructor({ storage }: { storage: StorageSource }) {
    this.#store = createInputStore(storage);
  }

  restore() {
    this.#restored ??= this.#restore();
    return this.#restored;
  }

  async add(inputs: EngineInput[], warnings: string[] = []) {
    const lookup = await loadZoneLookup();
    const added = inputs.map((input) => {
      const identified = { ...input, id: crypto.randomUUID() };
      const { addedAt, error } = this.#store.save(identified);
      return { ...toItem(identified, lookup), addedAt, saveError: error };
    });
    this.items = [...this.items, ...added];
    this.warnings = warnings;
    this.error = null;
    return added;
  }

  getById(id: string) {
    return [...this.items, ...this.examples].find(({ input }) => input.id === id);
  }

  remove(id: string) {
    this.#store.remove(id);
    this.items = this.items.filter(({ input }) => input.id !== id);
  }

  clear() {
    this.#store.clear();
    this.items = [];
  }

  fail(error: string) {
    this.error = error;
  }

  async #restore() {
    const lookup = await loadZoneLookup();
    const restored = this.#store
      .load()
      .filter(({ input }) => !this.getById(input.id))
      .map(({ input, addedAt }) => ({ ...toItem(input, lookup), addedAt }));
    this.items = [...restored, ...this.items];
    this.examples = toExampleInputs().map(({ input, example }) => ({ ...toItem(input, lookup), example }));
  }
}

export const session = new Session({ storage: () => localStorage });
