// app/utils/motion.ts
// One place to ask "should the app move less?". Nuxt auto-imports everything in app/utils, so code can just call
// prefersReducedMotion() without an import.
//
// The answer is yes when:
// - the phone or computer asks for less movement (the system setting "reduce motion", the CSS media query
//   prefers-reduced-motion), or
// - the user turned on "Minder beweging" in the app (Instellingen). The settings plugin then puts the class
//   "reduce-motion" on <html> (app/plugins/settings.ts)
// The CSS does the same check: see the ".reduce-motion" rules next to every "prefers-reduced-motion" rule.
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("reduce-motion");
}
