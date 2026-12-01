// app/plugins/settings.ts
// The settings of the user (the "Instellingen" page, app/pages/profile/settings.vue).
// A plugin is code Nuxt runs once when the app starts. `provide: { settings }` makes it available everywhere
// as $settings: in a component (Options API) you read this.$settings.state.showToasts, and change it the same way.
//
// The settings are saved in the browser (localStorage), so they are still there the next time the app opens.
// Some settings change the whole page, so they are put on the <html> element:
// - the class "reduce-motion": less movement (see app/utils/motion.ts and the CSS that checks this class)
// - the class "text-large" or "text-xlarge": bigger text (see app/assets/css/main.css)
// - data-theme="red", "green", ...: the color of the app (see app/utils/colorThemes.ts and main.css)
//
// The language is the one exception: it is saved in a cookie instead. A cookie is also sent to the server, so the
// server can draw the page in the right language straight away (see app/plugins/i18n.ts)
import { reactive, watch } from "vue";

// All settings with their standard value. A new setting only has to be added here (and on the settings page)
export const defaultSettings = {
  // ---- Bevestigingen ----
  // Ask "Document verwijderen?" before a document is deleted
  confirmDelete: true,
  // Ask "Wijzigingen niet opgeslagen" when the back button would throw away changes
  warnUnsaved: true,
  // Ask "App sluiten?" when the back button is tapped on the home screen
  confirmCloseApp: true,
  // Show the short message at the top after an action ("Plan gedeeld", "Document toegevoegd", ...)
  showToasts: true,
  // ---- Toegankelijkheid ----
  // Less movement: no page animations, no moving bubbles, no sliding drawers. Also on when the phone or computer
  // asks for it (prefers-reduced-motion), see app/utils/motion.ts
  reduceMotion: false,
  // The size of all text: "normal", "large" or "xlarge"
  textSize: "normal",
  // ---- Taal ----
  // The language of the app: "nl" (Nederlands) or "en" (English)
  language: "nl",
  // ---- Personalisatie ----
  // The color of the app: "blue", "red", "green", "purple" or "orange" (app/utils/colorThemes.ts)
  colorTheme: "blue",
  // The tap feedback: "darken", "shrink" or "off" (app/plugins/press-feedback.client.ts)
  pressFeedback: "darken",
  // The slow movement of the bubbles in the background (app/components/shared/BubbleBackground.vue)
  movingBackground: true,
  // The "Snel verder" card on the home screen
  showQuickContinue: true,
  // The order of the vault when it opens: "newest", "oldest", "a-z" or "z-a" (app/utils/sortOptions.ts)
  vaultSort: "newest",
};

export type Settings = typeof defaultSettings;

// The key under which the settings are saved in the browser
const storageKey = "gear-settings";
// The name of the cookie with the language
const languageCookieName = "gear-language";

export default defineNuxtPlugin(() => {
  // reactive() makes Vue watch this object: when a setting changes, everything that uses it updates by itself.
  // The standard values from app.config.ts are used for the tap feedback, so that file still sets the default
  const state = reactive<Settings>({ ...defaultSettings, pressFeedback: useAppConfig().pressFeedback });

  // useCookie is a Nuxt helper that reads and writes a cookie, on the server and in the browser.
  // maxAge: the cookie is kept for a year (in seconds)
  const languageCookie = useCookie<string>(languageCookieName, { maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  if (languageCookie.value === "en" || languageCookie.value === "nl") {
    state.language = languageCookie.value;
  }

  // The browser storage and the <html> element only exist in the browser, not on the server
  if (import.meta.client) {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const savedSettings = JSON.parse(saved);
        // Older versions had a switch "Grotere tekst" (largeText) instead of the three text sizes
        if (savedSettings.largeText === true && !savedSettings.textSize) savedSettings.textSize = "large";
        delete savedSettings.largeText;
        // The language comes from the cookie (see above), not from here
        delete savedSettings.language;
        // Object.assign copies the saved values over the standard values. Settings that were added later
        // keep their standard value, because they are not in the saved text yet
        Object.assign(state, savedSettings);
      }
    } catch {
      // The storage can be blocked, or the saved text can be broken. Then the standard values are used
    }

    // Puts the page-wide settings on <html> (classList.toggle adds or removes a class)
    const applyToPage = () => {
      const html = document.documentElement;
      html.classList.toggle("reduce-motion", state.reduceMotion);
      html.classList.toggle("text-large", state.textSize === "large");
      html.classList.toggle("text-xlarge", state.textSize === "xlarge");
      // Blue is the standard color and needs no data-theme
      if (state.colorTheme === "blue") {
        delete html.dataset.theme;
      } else {
        html.dataset.theme = state.colorTheme;
      }
    };
    applyToPage();

    // watch() with deep: true runs every time any setting changes: save it and update the page
    watch(
      state,
      () => {
        applyToPage();
        languageCookie.value = state.language;
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(state));
        } catch {
          // Storage can be blocked or full. Then the change only lasts until the app is closed
        }
      },
      { deep: true },
    );
  }

  const settings = {
    state,
    // "Instellingen herstellen": every setting back to its standard value.
    // The language stays as it is: someone who chose English should still be able to read the app after a reset
    reset() {
      Object.assign(state, { ...defaultSettings, pressFeedback: useAppConfig().pressFeedback, language: state.language });
    },
  };

  return { provide: { settings } };
});
