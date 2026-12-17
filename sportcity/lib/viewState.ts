// Стан екрана для перевірки вручну: ?state=loading | empty | error.
// Працює лише в режимі розробки (npm run dev). У зібраному сайті завжди звичайний вигляд.

export type ViewState = "loading" | "empty" | "error" | "success";

export function pickViewState(value: string | string[] | undefined): ViewState {
  if (process.env.NODE_ENV !== "development") return "success";
  return value === "loading" || value === "empty" || value === "error" ? value : "success";
}
