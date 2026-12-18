// Службові номери записів.

export function uid(prefix = "id") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(16).slice(2, 6)}`;
}

export function padNum(n: number) {
  return String(n).padStart(3, "0");
}
