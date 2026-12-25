export type FormStateOptions<T> = {
  value: () => T;
  onSubmit: (draft: T) => unknown;
};

export type DirtyOptions = {
  ignoreOrder?: boolean;
};

export class FormState<T extends object> {
  draft: T = $state() as T;
  #pending = $state(false);
  #options: FormStateOptions<T>;

  constructor(options: FormStateOptions<T>) {
    this.#options = options;
    this.draft = clone(options.value());
  }

  get saved(): T {
    return this.#options.value();
  }

  get pending() {
    return this.#pending;
  }

  get dirty() {
    return !isEqualValue(this.draft, this.saved, false);
  }

  isDirty = (path: string, { ignoreOrder = false }: DirtyOptions = {}) =>
    !isEqualValue(getPath(this.draft, path), getPath(this.saved, path), ignoreOrder);

  reset = (value: T = this.saved) => {
    this.draft = clone(value);
  };

  submit = async () => {
    if (this.#pending || !this.dirty) {
      return;
    }

    this.#pending = true;
    try {
      await this.#options.onSubmit(clone(this.draft));
    } finally {
      this.#pending = false;
    }
  };
}

const clone = <T>(value: T) => $state.snapshot(value) as T;

const isEqualValue = (a: unknown, b: unknown, ignoreOrder: boolean): boolean => {
  if (Object.is(a, b)) {
    return true;
  }

  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return false;
    }

    const [left, right] = ignoreOrder ? [[...a].sort(compareValues), [...b].sort(compareValues)] : [a, b];
    return left.every((item, index) => isEqualValue(item, right[index], ignoreOrder));
  }

  if (isRecord(a) && isRecord(b) && !Array.isArray(a) && !Array.isArray(b)) {
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every((key) => isEqualValue(a[key], b[key], ignoreOrder));
  }

  return false;
};

const compareValues = (a: unknown, b: unknown) => String(a).localeCompare(String(b));

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;

const getPath = (value: unknown, path: string) => {
  let current = value;
  for (const key of path.split('.')) {
    current = isRecord(current) ? current[key] : undefined;
  }

  return current;
};
