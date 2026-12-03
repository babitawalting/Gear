<!-- app/pages/education-plan-flow/diploma-description/plan-details.vue
     The second screen of the "diploma description" plan: the user fills in the details of the plan.
     The file name is the route: this page is at /education-plan-flow/diploma-description/plan-details (Nuxt file-based routing). -->
<script lang="ts">
// definePageMeta gives the page extra settings for the layout (Nuxt reads it before the page is shown).
// backTo: this is a step of setting up a new plan, so the back button leaves the setup and goes to the plans overview.
// When something was chosen or filled in, it first asks if the user wants to leave without saving (see hasUnsavedChanges)
definePageMeta({ backTo: "/plans-overview" });

export default defineComponent({
  // setup() is only used for Nuxt's useSeoMeta, which sets the page <title>.
  // The title is a function, so it changes by itself when the language changes (useNuxtApp() gives $t outside a template)
  setup() {
    const { $t } = useNuxtApp();
    useSeoMeta({ title: () => $t("pageTitles.planDetails") });
  },
  data() {
    // The previous screen sends the title in the address ("?title=HBO-bachelor beschrijving").
    // this.$route.query holds the part after the "?"
    const titleFromAddress = this.$route.query.title;
    const diplomaFromAddress = this.$route.query.diploma;
    return {
      // The chosen diploma, for example "HBO-bachelor". The plan page needs it for its texts
      diploma: typeof diplomaFromAddress === "string" ? diplomaFromAddress : "",
      // The title of the plan, filled in from the chosen diploma. The user can change it
      title: typeof titleFromAddress === "string" ? titleFromAddress : "",
      // The end date, written as "2026-11-14". Empty means no date
      endDate: "",
    };
  },
  computed: {
    // Always true: the user already chose a diploma on the step before, and leaving now throws that away
    hasUnsavedChanges(): boolean {
      return true;
    },
  },
  watch: {
    // Tells the back button (TopBar) if this page has unsaved changes ($unsavedChanges, app/plugins/unsaved-changes.ts).
    // immediate: true runs it once right away when the page opens, and then every time the value changes
    hasUnsavedChanges: {
      handler(hasChanges: boolean) {
        this.$unsavedChanges.set(hasChanges);
      },
      immediate: true,
    },
  },
  methods: {
    // Called when the user presses "Volgende": starts a new plan with this title (0%, no evidence).
    // The plan does not exist in a database yet, so the id "5" is a sample (startDiplomaDescription is in app/utils)
    goToNextStep() {
      startDiplomaDescription("5", this.title.trim(), this.diploma);
      // The user goes to the plans overview, where the new plan is in the list. The short message at the top
      // confirms it ($toast, app/plugins/toast.ts); tapping it opens the new plan
      this.$toast.show({ title: this.$t("toasts.planCreated"), message: this.$t("toasts.planCreatedText"), messageTitle: this.title.trim(), to: "/plans/diploma-description/5" });
      navigateTo("/plans-overview");
    },
  },
});
</script>

<template>
  <div class="flex flex-1 flex-col gap-6 pt-4 pb-7">
    <PageHeader :title="$t('pageTitles.planDetails')" :subtitle="$t('flows.diplomaDescription')" />

    <div class="flex flex-col gap-5">
      <FormField v-model="title" :label="$t('common.title')" required />
      <FormField v-model="endDate" :label="$t('common.endDate')" type="date" />
    </div>

    <!-- The title is required, so the button stays grey until it is filled in. mt-auto pushes it to the bottom -->
    <div class="mt-auto">
      <PrimaryButton :label="$t('common.next')" :disabled="title.trim() === ''" @click="goToNextStep" />
    </div>
  </div>
</template>
