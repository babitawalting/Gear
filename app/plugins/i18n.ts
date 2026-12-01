// app/plugins/i18n.ts
// Translations: the app can be shown in Dutch (nl) or English (en), chosen in Instellingen → Taal.
// "i18n" is short for "internationalization" (an i, 18 letters, and an n).
//
// All texts the user sees are in two files with the same shape: app/locales/nl.ts and app/locales/en.ts.
// A text is found by its key: "settings.title" is the `title` inside `settings`.
// This plugin gives every component $t(key): in a template {{ $t("settings.title") }}, in a method this.$t("settings.title").
// Texts can have a gap that is filled in: "Het plan {title} is gedeeld." with $t("plans.sharedMessage", { title: "CV" }).
//
// $t reads the chosen language from $settings (app/plugins/settings.ts). Because that is reactive, every text on the
// screen changes by itself when the user picks another language.
// Example data (plan names, documents in the vault, messages) is not translated: it is the user's own content.
import nl from "../locales/nl";
import en from "../locales/en";

// All languages with their texts. A new language only needs a new file in app/locales and a line here
const messages: Record<string, unknown> = { nl, en };

// Looks up "settings.title" in an object: first `settings`, then `title` inside it.
// Returns undefined when a part is missing
function findText(texts: unknown, key: string): string | undefined {
  let current = texts;
  for (const part of key.split(".")) {
    if (current === null || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === "string" ? current : undefined;
}

export default defineNuxtPlugin((nuxtApp) => {
  function t(key: string, params: Record<string, string | number> = {}): string {
    const language = nuxtApp.$settings.state.language;
    // When a text is missing in the chosen language, the Dutch text is used. When it is missing everywhere, the key
    // itself is shown, so a forgotten text is easy to spot on the screen
    const text = findText(messages[language], key) ?? findText(messages.nl, key) ?? key;
    // Fills in the gaps: {title} becomes params.title
    return text.replace(/\{(\w+)\}/g, (gap, name: string) => (name in params ? String(params[name]) : gap));
  }

  return { provide: { t } };
});
