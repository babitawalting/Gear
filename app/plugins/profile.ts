// app/plugins/profile.ts
// The personal details of the user (first name, last name, e-mail address, phone number, biography and profile picture),
// for the whole app. They are changed on the Profielinformatie page, and shown on the profile page, the home screen
// ("Goedemiddag, Ravi") and in the account button of the top bar (the initials or the picture).
//
// A plugin is code Nuxt runs once when the app starts. `provide: { profile }` makes it available everywhere as
// $profile: in a component (Options API) you read this.$profile.state.firstName, this.$profile.fullName() and
// this.$profile.initials(), and save new details with this.$profile.save({ ... }).
//
// There is no backend yet, so the details are saved in the browser (localStorage), the same way as the settings
// (app/plugins/settings.ts) and the vault (app/utils/vaultDocuments.ts). They are still there after a refresh.
import { reactive } from "vue";

// The key under which the details are saved in the browser
const storageKey = "gear-profile";

export default defineNuxtPlugin((nuxtApp) => {
  // reactive() makes Vue watch this object: after save(), every page and the top bar show the new details by themselves
  const state = reactive<ProfileUser>({ ...defaultProfileUser });

  // Reads the saved details from the browser storage (only once)
  let hasLoaded = false;
  const loadSavedDetails = () => {
    if (hasLoaded) return;
    hasLoaded = true;
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        // Object.assign copies the saved values over the demo values
        Object.assign(state, JSON.parse(saved));
      }
    } catch {
      // The storage can be blocked, or the saved text can be broken. Then the demo user is used
    }
  };

  // The browser storage only exists in the browser. The server draws the page with the demo user, so the browser
  // first has to take over that same page (hydration) before the saved details may change it. Changing them earlier
  // makes the browser's first drawing different from the server's, and Vue warns about that (a hydration mismatch).
  // "app:suspense:resolve" is the moment Nuxt has finished the hydration, so the saved name shows straight after it
  if (import.meta.client) {
    nuxtApp.hook("app:suspense:resolve", loadSavedDetails);
  }

  const profile = {
    state,
    // "Ravi Santos"
    fullName(): string {
      return profileFullName(state);
    },
    // "RS"
    initials(): string {
      return profileInitials(state);
    },
    // Saves new details (already checked with validateProfileUser on the page)
    save(details: ProfileUser) {
      Object.assign(state, details);
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(state));
      } catch {
        // Storage can be blocked or full. Then the change only lasts until the app is closed
      }
    },
  };

  return { provide: { profile } };
});
