// app/utils/colorThemes.ts
// The colors the user can choose in Instellingen → Personalisatie → "Kleur van de app".
// Every theme replaces the blue of the app (buttons, headers, the active tab, focus outlines) and the pale blue of
// the bubbles in the background. Navy text, grey, sand and white stay the same in every theme.
// The colors themselves are set in app/assets/css/main.css (html[data-theme="..."]): that is where the app uses them.
// They are repeated here only for the round color buttons on the settings page, which show every theme at once.
// Every accent color must have a contrast of at least 4.5 : 1 with the white of the app (#FCFCFC), the WCAG AA rule
// for normal text. That works both ways: white text on a blue button and blue text on the white page.
// Contrast with #FCFCFC: blue 5.92, red 6.37, green 6.36, purple 7.20, orange 5.34.
// A new color must also reach 4.5 (check it with a contrast checker, for example webaim.org/resources/contrastchecker).
// Files in app/utils are auto-imported by Nuxt, so colorThemes can be used everywhere without an import.

export interface ColorTheme {
  // The value saved in the settings ($settings.state.colorTheme) and put on <html data-theme="...">
  value: string;
  // The accent color (what blue is in the standard theme)
  accent: string;
}

export const colorThemes: ColorTheme[] = [
  { value: "blue", accent: "#01689b" },
  { value: "red", accent: "#b3261e" },
  { value: "green", accent: "#1e6b3a" },
  { value: "purple", accent: "#6b3fa0" },
  { value: "orange", accent: "#b04a0c" },
];
