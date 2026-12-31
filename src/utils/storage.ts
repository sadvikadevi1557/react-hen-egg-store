// localStorage can throw, for example in private browsing or when it is full.
// The result is `unknown`, because saved data can be old or edited by hand.
export function loadJson(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

// Returns false when the value could not be saved.
export function saveJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
