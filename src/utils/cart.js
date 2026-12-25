// A cart line is { item, qty }. Lines are matched by item id.
function changeQty(lines, id, amount) {
  return lines.map((line) =>
    line.item.id === id ? { ...line, qty: line.qty + amount } : line,
  );
}
function addLine(lines, newLine) {
  const { id } = newLine.item;
  return lines.some((line) => line.item.id === id)
    ? changeQty(lines, id, newLine.qty)
    : [...lines, newLine];
}

export function cartReducer(lines, action) {
  switch (action.type) {
    case "add":
      return addLine(lines, { item: action.item, qty: 1 });
    case "decrease":
      return changeQty(lines, action.id, -1).filter((line) => line.qty > 0);
    case "remove":
      return lines.filter((line) => line.item.id !== action.id);
    case "restore": // Undo a removed line.
      return addLine(lines, action.line);
    case "clear":
      return [];
    default:
      throw new Error("Unknown cart action");
  }
}

export function totals(lines) {
  return lines.reduce(
    (sum, { item, qty }) => ({
      count: sum.count + qty,
      cents: sum.cents + qty * item.price,
      eggs: sum.eggs + qty * item.size,
    }),
    { count: 0, cents: 0, eggs: 0 },
  );
}
