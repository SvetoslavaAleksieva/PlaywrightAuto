// A generic in-memory repository.
// T can be any type, as long as it has an `id: number` field.

export class Repository<T extends { id: number }> {
  private items = new Map<number, T>();

  // Add a new item, or replace the one with the same id
  save(item: T): T {
    this.items.set(item.id, { ...item }); // store a copy, so outside changes don't leak in
    return item;
  }

  // Find one item by id, or undefined if there is none
  get(id: number): T | undefined {
    const item = this.items.get(id);
    return item === undefined ? undefined : { ...item };
  }

  getAll(): T[] {
    return [...this.items.values()].map((item) => ({ ...item }));
  }

  // Change some fields. The id can't be changed: Omit<T, 'id'> removes it.
  update(id: number, changes: Partial<Omit<T, 'id'>>): T {
    const existing = this.items.get(id);
    if (existing === undefined) {
      throw new Error(`Cannot update: no item with id ${id}`);
    }
    const updated: T = { ...existing, ...changes };
    this.items.set(id, updated);
    return { ...updated };
  }

  // Remove an item. Returns true if something was removed.
  delete(id: number): boolean {
    return this.items.delete(id);
  }
}
