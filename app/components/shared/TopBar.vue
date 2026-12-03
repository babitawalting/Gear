<!-- app/components/shared/TopBar.vue
     The bar at the top of every page: a back button on the left, the Gear logo in the middle and the account button on the right.
     It is shown once in app/layouts/default.vue, so pages never add it themselves.
     A page can hide the account button with definePageMeta({ accountButton: false }).
     Usage (only in the layout): <TopBar /> -->
<script lang="ts">
export default defineComponent({
  props: {
    // The initials of the logged-in user. Sample value for now, later this comes from the user's account
    userInitials: { type: String, default: "RS" },
    // The profile picture of the user as a data URL. Empty (the standard) shows the initials
    userPhoto: { type: String, default: "" },
  },
  data() {
    return {
      // True while the popup "Wijzigingen niet opgeslagen" is shown (see goBack)
      isUnsavedPopupOpen: false,
      // True while the popup "App sluiten?" is shown (the back button on the home screen)
      isClosePopupOpen: false,
    };
  },
  computed: {
    // Every page shows the account button, unless it sets definePageMeta({ accountButton: false }).
    // The profile page does this: the button opens the profile, so it is not needed on the profile itself (Figma "Profiel V3")
    showAccountButton(): boolean {
      return this.$route.meta.accountButton !== false;
    },
    // The page the back button goes to. The app is built like a tree with the home screen at the root:
    // every page names the page above it with definePageMeta({ backTo: "/vault" }).
    // A page without backTo is directly under the home screen. So the button never goes to "the page you saw before",
    // it always goes one level up, and in the end it always reaches the home screen.
    // One exception: a page that can be opened from two places. A plan normally sits under "Plannen", but it can also be
    // opened from "Gedeeld". Then the link adds ?from=shared to the address, and the button goes back to "Gedeeld"
    // (see fromPages in app/utils/fromPages.ts)
    backTarget(): string {
      const fromPage = fromPagePath(this.$route.query.from);
      if (fromPage !== "") return fromPage;
      const backTo = this.$route.meta.backTo;
      return typeof backTo === "string" ? backTo : "/home";
    },
  },
  methods: {
    // Called when the user taps the back button
    goBack() {
      // On the home screen there is no page above it: ask if the user wants to close the app
      // ("App sluiten?" can be turned off in Instellingen, $settings: then the app closes straight away)
      if (this.$route.path === "/home") {
        if (this.$settings.state.confirmCloseApp) {
          this.isClosePopupOpen = true;
        } else {
          this.closeApp();
        }
        return;
      }
      // The page has changes that are not saved yet ($unsavedChanges, app/plugins/unsaved-changes.ts): ask first
      // ("Wijzigingen niet opgeslagen" can be turned off in Instellingen: then it goes back straight away)
      if (this.$unsavedChanges.state.hasChanges && this.$settings.state.warnUnsaved) {
        this.isUnsavedPopupOpen = true;
        return;
      }
      this.leavePage();
    },
    // Goes one level up. replace: true replaces this page in the browser history instead of adding a new step,
    // so the back button of the browser doesn't bounce between the two pages
    leavePage() {
      this.isUnsavedPopupOpen = false;
      navigateTo(this.backTarget, { replace: true });
    },
    // "Sluiten" in the popup on the home screen. A website can only close a browser tab it opened itself,
    // so window.close() often does nothing. Then we go to the start screen, which is how this prototype "closes":
    // the user has to tap the start screen and type the PIN again
    closeApp() {
      this.isClosePopupOpen = false;
      window.close();
      navigateTo("/", { replace: true });
    },
  },
});
</script>

<template>
  <!-- The three parts are spread over the width: justify-between puts the logo exactly between the two round buttons,
       because both buttons have the same width -->
  <div class="flex items-center justify-between py-3">
    <!-- The circle looks 32px (size-8), but before:-inset-1.5 makes the tappable area 44px (the skill's minimum) -->
    <button
      type="button"
      :aria-label="$t('common.back')"
      class="relative flex size-8 items-center justify-center rounded-full border border-sand bg-white text-blue before:absolute before:-inset-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
      @click="goBack"
    >
      <!-- There is no arrow-left icon, so the arrow-right icon is turned around (rotate-180) -->
      <IconDisplay name="arrow-right" class="size-5 rotate-180" />
    </button>

    <!-- NuxtLink is Nuxt's link to another page of the app. The logo opens the home page.
         The logo itself is read as "Gear", aria-label tells screen readers where the link goes -->
    <NuxtLink
      to="/home"
      :aria-label="$t('topBar.homeLink')"
      class="flex min-h-11 items-center rounded-xl focus-visible:outline-2 focus-visible:outline-blue"
    >
      <GearLogo />
    </NuxtLink>

    <!-- The account button: a blue circle with the initials of the user. It opens the profile page -->
    <NuxtLink
      v-if="showAccountButton"
      to="/profile"
      :aria-label="$t('topBar.profile')"
      class="relative flex size-8 items-center justify-center rounded-full bg-blue text-xs font-semibold text-white before:absolute before:-inset-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
    >
      <!-- With a profile picture the circle shows it (object-cover keeps its proportions), otherwise the initials.
           A plain <img>: the picture is a data URL, which NuxtImg can't resize. alt="": the link already has an aria-label -->
      <img v-if="userPhoto !== ''" :src="userPhoto" alt="" class="size-full rounded-full object-cover">
      <span v-else aria-hidden="true">{{ userInitials }}</span>
    </NuxtLink>
    <!-- Without the account button an empty space of the same size keeps the logo exactly in the middle -->
    <span v-else class="size-8" aria-hidden="true" />

    <!-- Asked by the back button when the page has unsaved changes. "Doorgaan" leaves the page without saving -->
    <ConfirmPopup
      :open="isUnsavedPopupOpen"
      :title="$t('topBar.unsavedTitle')"
      :message="$t('topBar.unsavedMessage')"
      :confirm-label="$t('topBar.unsavedConfirm')"
      @close="isUnsavedPopupOpen = false"
      @confirm="leavePage"
    />
    <!-- Asked by the back button on the home screen -->
    <ConfirmPopup
      :open="isClosePopupOpen"
      :title="$t('topBar.closeTitle')"
      :message="$t('topBar.closeMessage')"
      :confirm-label="$t('topBar.closeConfirm')"
      @close="isClosePopupOpen = false"
      @confirm="closeApp"
    />
  </div>
</template>
