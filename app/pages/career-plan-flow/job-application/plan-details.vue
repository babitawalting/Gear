<!-- app/pages/career-plan-flow/job-application/plan-details.vue
     The second screen of the job application plan ("Sollicitatie"): the user fills in the job and the end date.
     The file name is the route: this page is at /career-plan-flow/job-application/plan-details (Nuxt file-based routing). -->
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
    return {
      // The title of the plan: the job the user applies for, for example "Software developer"
      title: "",
      // The end date (for example the closing date of the vacancy), written as "2026-11-14". Empty means no date
      endDate: "",
    };
  },
  computed: {
    // True once the user typed a job title or chose an end date
    hasUnsavedChanges(): boolean {
      return this.title.trim() !== "" || this.endDate !== "";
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
    // The plan does not exist in a database yet, so the id "7" is a sample (startJobApplication is in app/utils)
    goToNextStep() {
      startJobApplication("7", this.title.trim());
      // The user goes to the plans overview, where the new plan is in the list. The short message at the top
      // confirms it ($toast, app/plugins/toast.ts); tapping it opens the new plan
      this.$toast.show({ title: this.$t("toasts.planCreated"), message: this.$t("toasts.planCreatedText"), messageTitle: this.title.trim(), to: "/plans/job-application/7" });
      navigateTo("/plans-overview");
    },
  },
});
</script>

<template>
  <div class="flex flex-1 flex-col gap-6 pt-4 pb-7">
    <PageHeader :title="$t('pageTitles.planDetails')" :subtitle="$t('flows.jobApplication')" />

    <div class="flex flex-col gap-5">
      <FormField v-model="title" :label="$t('flows.jobTitle')" required />
      <FormField v-model="endDate" :label="$t('common.endDate')" type="date" />
    </div>

    <!-- The job is required, so the button stays grey until it is filled in. mt-auto pushes it to the bottom -->
    <div class="mt-auto">
      <PrimaryButton :label="$t('common.next')" :disabled="title.trim() === ''" @click="goToNextStep" />
    </div>
  </div>
</template>
