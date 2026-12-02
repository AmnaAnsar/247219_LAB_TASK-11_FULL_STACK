// Decides if a sale is good before anything is stored.
// A good sale is a name and a whole number of tins (a JSON number, not a string).
function checkLine(name, count, unitPrice, countKey) {
  if (typeof name !== "string" || name.trim() === "") {
    return { error: "Type a name." };
  }
  if (typeof count === "string" || typeof count !== "number" || !Number.isInteger(count) || count < 1) {
    return { error: "Type a number." };
  }
  const line = { name: name.trim(), money: count * unitPrice };
  line[countKey] = count;
  return { line: line };
}

module.exports = { checkLine };
