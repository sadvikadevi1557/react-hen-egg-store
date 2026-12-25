// Adds the value to the list, or removes it when it is already there.
export function toggleItem(list, value) {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}
