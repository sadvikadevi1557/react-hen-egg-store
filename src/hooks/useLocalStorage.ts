import { useEffect, useState } from "react";
import { loadJson, saveJson } from "../utils/storage";

interface StorageOptions<T> {
  parse: (data: unknown) => T;
  serialize?: (value: T) => unknown;
}

// Works like useState, but keeps the value in localStorage.
// `parse` checks what was loaded and `serialize` prepares what is saved.
export function useLocalStorage<T>(
  key: string,
  { parse, serialize = (value) => value }: StorageOptions<T>,
) {
  const [value, setValue] = useState(() => parse(loadJson(key)));
  useEffect(() => {
    saveJson(key, serialize(value));
  }, [key, value]);
  return [value, setValue] as const;
}

export const parseList = (data: unknown): unknown[] =>
  Array.isArray(data) ? data : [];
