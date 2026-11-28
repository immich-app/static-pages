export class MemoryStorage implements Storage {
  private items = new Map<string, string>();

  constructor(private readonly quotaBytes = Infinity) {}

  get length() {
    return this.items.size;
  }

  key(index: number) {
    return this.items.keys().toArray()[index] ?? null;
  }

  getItem(key: string) {
    return this.items.get(key) ?? null;
  }

  setItem(key: string, value: string) {
    const others = [...this.items].filter(([existing]) => existing !== key);
    const used = others.reduce((total, [name, text]) => total + name.length + text.length, 0);
    if (used + key.length + value.length > this.quotaBytes) {
      throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
    }

    this.items.set(key, value);
  }

  removeItem(key: string) {
    this.items.delete(key);
  }

  clear() {
    this.items.clear();
  }
}
