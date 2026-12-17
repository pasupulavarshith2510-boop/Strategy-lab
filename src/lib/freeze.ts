export function freeze<T>(object: T): T {
  if (object && typeof object === "object" && !Object.isFrozen(object)) {
    for (const child of Object.values(object)) freeze(child);
    Object.freeze(object);
  }
  return object;
}
