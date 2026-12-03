// app/utils/fromPages.ts
// Some pages can be opened from two places. A plan normally sits under "Plannen", but it can also be opened from
// "Gedeeld". The link from "Gedeeld" adds ?from=shared to the address (/plans/7?from=shared). The back button in the
// top bar (TopBar) reads it, so it goes back to "Gedeeld" instead of "Plannen".
// Only the names in this list are used. Something else in the address (for example ?from=https://...) is ignored,
// so a link can never send the back button to a strange place.
// Nuxt auto-imports everything in app/utils, so fromPagePath() can be used without an import.

// The name in the address → the page the back button goes to
const fromPages: Record<string, string> = {
  shared: "/shared",
};

// The page for ?from=..., or "" when the address has no (known) from.
// $route.query.from can be a string, a list or nothing, so every case is checked
export function fromPagePath(from: unknown): string {
  return typeof from === "string" ? (fromPages[from] ?? "") : "";
}
