// app/plugins/unsaved-changes.ts
// Remembers whether the page that is open now has changes that are not saved yet, for example a new document with a
// title typed in, or a plan that is being set up. The back button in the top bar (TopBar) reads this: with unsaved
// changes it first asks "Wijzigingen niet opgeslagen", without them it goes back straight away.
//
// A plugin is code Nuxt runs once when the app starts. `provide: { unsavedChanges }` makes it available everywhere
// as $unsavedChanges: in a component (Options API) you write this.$unsavedChanges.set(true).
//
// Usage in a page: watch a computed value that says if something was filled in, and pass it on:
//   watch: { hasUnsavedChanges: { handler(value) { this.$unsavedChanges.set(value); }, immediate: true } }
// After every page change it is reset to false, so a new page always starts without unsaved changes.
import { reactive } from "vue";

export default defineNuxtPlugin((nuxtApp) => {
  // reactive() makes Vue watch this object, so the top bar always sees the newest value
  const state = reactive({ hasChanges: false });

  const unsavedChanges = {
    state,
    set(hasChanges: boolean) {
      state.hasChanges = hasChanges;
    },
  };

  // router.afterEach runs after every page change: the new page starts clean (it sets its own value when it opens)
  nuxtApp.$router.afterEach(() => {
    state.hasChanges = false;
  });

  return { provide: { unsavedChanges } };
});
