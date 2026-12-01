<!-- app/pages/profile/settings.vue
     The file name is the route: this page is at /profile/settings (Nuxt file-based routing).
     "Instellingen" from the profile page: the user chooses how the app behaves. Four groups:
     - Bevestigingen: which questions and messages the app shows
     - Toegankelijkheid: less movement and the size of the text
     - Taal: Nederlands or English
     - Personalisatie: the color of the app, the tap feedback, the moving background, the home screen and the vault
     Every change is used straight away and saved in the browser ($settings, app/plugins/settings.ts).
     All texts come from app/locales ($t, app/plugins/i18n.ts), so this page also switches language right away. -->
<script lang="ts">
// definePageMeta gives the page extra settings for the layout (Nuxt reads it before the page is shown).
// bottomNav: show the navigation bar. backTo: Instellingen is a page of the profile, so the back button goes to the profile
definePageMeta({ bottomNav: true, backTo: "/profile" });

export default defineComponent({
  // setup() is only used for Nuxt's useSeoMeta, which sets the page <title>.
  // The title is a function, so it changes by itself when the language changes (useNuxtApp() gives $t outside a template)
  setup() {
    const { $t } = useNuxtApp();
    useSeoMeta({ title: () => $t("pageTitles.settings") });
  },
  data() {
    return {
      // The choices of the settings with more than two options. The values are saved in the settings
      // (app/plugins/settings.ts), labelKey is the key of the text in app/locales
      textSizeOptions: [
        { value: "normal", labelKey: "settings.textNormal" },
        { value: "large", labelKey: "settings.textLarge" },
        { value: "xlarge", labelKey: "settings.textXLarge" },
      ],
      // Every language is written in its own language, so people can always find theirs
      languageOptions: [
        { value: "nl", labelKey: "settings.languageNl" },
        { value: "en", labelKey: "settings.languageEn" },
      ],
      pressFeedbackOptions: [
        { value: "darken", labelKey: "settings.pressDarken" },
        { value: "shrink", labelKey: "settings.pressShrink" },
        { value: "off", labelKey: "settings.pressOff" },
      ],
      vaultSortOptions: [
        { value: "newest", labelKey: "settings.sortNewest" },
        { value: "oldest", labelKey: "settings.sortOldest" },
        { value: "a-z", labelKey: "settings.sortAToZ" },
        { value: "z-a", labelKey: "settings.sortZToA" },
      ],
      // True when the phone or computer itself already asks for less movement. Checked in mounted()
      systemReducesMotion: false,
      // True while the popup "Instellingen herstellen?" is shown
      isResetPopupOpen: false,
    };
  },
  // mounted() runs once, when the page is on the screen. window only exists in the browser
  mounted() {
    this.systemReducesMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  },
  methods: {
    // "Herstellen" in the popup: every setting goes back to its standard value (the language stays)
    resetSettings() {
      this.isResetPopupOpen = false;
      this.$settings.reset();
      this.$toast.show({ title: this.$t("settings.resetDone"), message: this.$t("settings.resetDoneText") });
    },
  },
});
</script>

<template>
  <div class="flex flex-1 flex-col gap-6 py-4">
    <PageHeader :title="$t('pageTitles.settings')" :subtitle="$t('profile.settingsText')" />

    <!-- <ClientOnly> is a Nuxt component: its content is only drawn in the browser. The settings are saved in the
         browser, so the server doesn't know them and would draw the standard values first -->
    <ClientOnly>
      <!-- $settings.state is the object with all settings (app/plugins/settings.ts). v-model on it changes the setting
           directly, and the plugin saves it -->
      <section class="flex flex-col gap-3" aria-labelledby="settings-confirmations">
        <h2 id="settings-confirmations" class="text-xl leading-7 font-semibold text-blue">{{ $t("settings.confirmations") }}</h2>
        <SettingsToggle
          v-model="$settings.state.confirmDelete"
          :title="$t('settings.confirmDelete')"
          :description="$t('settings.confirmDeleteText')"
        />
        <SettingsToggle
          v-model="$settings.state.warnUnsaved"
          :title="$t('settings.warnUnsaved')"
          :description="$t('settings.warnUnsavedText')"
        />
        <SettingsToggle
          v-model="$settings.state.confirmCloseApp"
          :title="$t('settings.confirmClose')"
          :description="$t('settings.confirmCloseText')"
        />
        <SettingsToggle
          v-model="$settings.state.showToasts"
          :title="$t('settings.showToasts')"
          :description="$t('settings.showToastsText')"
        />
      </section>

      <section class="flex flex-col gap-3" aria-labelledby="settings-accessibility">
        <h2 id="settings-accessibility" class="text-xl leading-7 font-semibold text-blue">{{ $t("settings.accessibility") }}</h2>
        <SettingsToggle
          v-model="$settings.state.reduceMotion"
          :title="$t('settings.reduceMotion')"
          :description="$t('settings.reduceMotionText')"
        />
        <!-- role="status": screen readers read this when it appears -->
        <p v-if="systemReducesMotion" role="status" class="-mt-1 text-xs leading-4 font-normal text-grey">
          {{ $t("settings.systemReducesMotion") }}
        </p>
        <SettingsChoice
          v-model="$settings.state.textSize"
          :title="$t('settings.textSize')"
          :description="$t('settings.textSizeText')"
          :options="textSizeOptions"
        />
      </section>

      <section class="flex flex-col gap-3" aria-labelledby="settings-language">
        <h2 id="settings-language" class="text-xl leading-7 font-semibold text-blue">{{ $t("settings.languageSection") }}</h2>
        <SettingsChoice
          v-model="$settings.state.language"
          :title="$t('settings.language')"
          :description="$t('settings.languageText')"
          :options="languageOptions"
        />
      </section>

      <section class="flex flex-col gap-3" aria-labelledby="settings-personal">
        <h2 id="settings-personal" class="text-xl leading-7 font-semibold text-blue">{{ $t("settings.personal") }}</h2>
        <SettingsColorChoice v-model="$settings.state.colorTheme" />
        <SettingsChoice
          v-model="$settings.state.pressFeedback"
          :title="$t('settings.pressFeedback')"
          :description="$t('settings.pressFeedbackText')"
          :options="pressFeedbackOptions"
        />
        <SettingsToggle
          v-model="$settings.state.movingBackground"
          :title="$t('settings.movingBackground')"
          :description="$t('settings.movingBackgroundText')"
        />
        <SettingsToggle
          v-model="$settings.state.showQuickContinue"
          :title="$t('settings.quickContinue')"
          :description="$t('settings.quickContinueText')"
        />
        <SettingsChoice
          v-model="$settings.state.vaultSort"
          :title="$t('settings.vaultSort')"
          :description="$t('settings.vaultSortText')"
          :options="vaultSortOptions"
        />
      </section>

      <!-- Secondary state: not the main action of this page -->
      <SecondaryButton :label="$t('settings.reset')" @click="isResetPopupOpen = true" />
    </ClientOnly>

    <ConfirmPopup
      :open="isResetPopupOpen"
      :title="$t('settings.resetTitle')"
      :message="$t('settings.resetMessage')"
      :confirm-label="$t('settings.resetConfirm')"
      @close="isResetPopupOpen = false"
      @confirm="resetSettings"
    />
  </div>
</template>
