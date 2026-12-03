// app/plugins/toast.ts
// The short message at the top of the screen that confirms what the user just did ("Document toegevoegd",
// "Plan gearchiveerd", ...). There is one for the whole app: it is shown in app/layouts/default.vue (AppToast).
// The layout stays on the screen while the page changes, so the message stays visible on the next page too.
//
// A plugin is code Nuxt runs once when the app starts. `provide: { toast }` makes it available everywhere as $toast:
// in a component (Options API) you write this.$toast.show({ ... }).
//
// Usage:
//   this.$toast.show({ title: "Document toegevoegd", message: '"CV" staat nu in uw kluis.', to: "/vault/cv" });
//   this.$toast.show({ title: "Plan gedeeld", message: $t("toasts.planSharedText"), messageTitle: plan.title });
//     (with messageTitle, a long title is cut off in the message instead of making it huge)
//   navigateTo("/vault");   // the message stays while the vault opens
// `to` is optional: with it, tapping the message opens that page.
import { nextTick, reactive } from "vue";

// What one message says
interface ToastContent {
  // The bold first line, in Dutch
  title: string;
  // The second line, in Dutch
  message: string;
  // Optional: a plan or document title for the gap {title} in the message. It is cut off when it is too long
  // (TextWithTitle), so give the message without filling it in: message: $t("toasts.planSharedText"), messageTitle: "CV"
  messageTitle?: string;
  // Optional: the page that opens when the user taps the message
  to?: string;
}

export default defineNuxtPlugin((nuxtApp) => {
  // reactive() makes Vue watch this object: when show() changes it, the layout updates the message by itself
  const state = reactive({
    isOpen: false,
    title: "",
    message: "",
    messageTitle: "",
    to: "",
  });

  const toast = {
    state,
    // Shows a message. When another message is still visible, it closes first and the new one comes in,
    // so its 5 seconds start again (nextTick waits until Vue has removed the old one)
    async show(content: ToastContent) {
      // "Meldingen na acties" turned off in Instellingen ($settings, app/plugins/settings.ts): show nothing
      if (!nuxtApp.$settings.state.showToasts) return;
      if (state.isOpen) {
        state.isOpen = false;
        await nextTick();
      }
      state.title = content.title;
      state.message = content.message;
      state.messageTitle = content.messageTitle ?? "";
      state.to = content.to ?? "";
      state.isOpen = true;
    },
    close() {
      state.isOpen = false;
    },
  };

  return { provide: { toast } };
});
