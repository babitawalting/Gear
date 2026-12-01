// app/app.config.ts
// Settings for the whole app that the code can read with useAppConfig() (Nuxt auto-imports it).
// Changing a value here updates the running app straight away, no restart needed.

export default defineAppConfig({
  // The feedback when the user taps a button, link or card (see app/plugins/press-feedback.client.ts):
  // - "darken": the item gets a little darker for a moment (off-white turns light grey)
  // - "shrink": the item shrinks a little and pops back, like a real button being pressed
  // - "off":    no feedback
  // To compare the two versions without changing this file, add ?press=darken or ?press=shrink to the address
  // in the browser, for example http://localhost:3000/home?press=shrink. The browser remembers that choice
  // until you choose another one (?press=default goes back to the value below)
  pressFeedback: "darken",
});
