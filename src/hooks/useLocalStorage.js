import { useEffect, useState } from "react";
import { loadJson, saveJson } from "../utils/storage";

const same = (value) => value;

// Works like useState, but keeps the value in localStorage.
// `parse` checks what was loaded and `serialize` prepares what is saved.
export function useLocalStorage(key, { parse = same, serialize = same } = {}) {
  const [value, setValue] = useState(() => parse(loadJson(key)));
  useEffect(() => {
    saveJson(key, serialize(value));
  }, [key, value]);
  return [value, setValue];
}

export const parseList = (data) => (Array.isArray(data) ? data : []);
