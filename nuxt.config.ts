// https://nuxt.com/docs/api/configuration/nuxt-config

import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  modules: [
    "@nuxt/a11y",
    "@nuxt/content",
    "@nuxt/eslint",
    "@nuxt/fonts",
    "@nuxt/hints",
    "@nuxt/icon/module",
    "@nuxt/image",
    "@nuxt/scripts",
    "@nuxt/test-utils/module",
  ],
  // Components in app/components/shared keep their short name: <SearchBar />, not <SharedSearchBar />
  components: [
    { path: "~/components/shared", pathPrefix: false },
    // Components in personal-plan-flow start with PPF (short for personal plan flow): <PPFGetDrivingLicenceExamCard />, not <PersonalPlanFlowPPFGetDrivingLicenceExamCard />
    { path: "~/components/personal-plan-flow", pathPrefix: false },
    // The category sheet components keep a short name: <PlanCategorySheet />, not <PlansOverviewNewPlanCategorySheet />
    { path: "~/components/plans-overview/new-plan", pathPrefix: false },
    "~/components",
  ],
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  fonts: {
    families: [{ name: "Public Sans", weights: [400, 600] }],
  },
  css: ['~/assets/css/main.css'],
  // Also saves compressed copies (.gz and .br) of the CSS and JavaScript when building, so pages load faster.
  // The browser unpacks them to exactly the same files. Only used by "npm run build", not by "npm run dev"
  nitro: { compressPublicAssets: true },
  vite: {
    plugins: [tailwindcss(),
    ]
  },
});
