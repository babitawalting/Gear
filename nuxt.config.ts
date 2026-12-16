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
  // The icon in the browser tab (the files are in public/). Browsers that can't show the .svg use the .ico
  // apple-touch-icon: the icon when someone adds the site to the home screen of an iPhone or iPad
  app: {
    head: {
      link: [
        { rel: "icon", href: "/favicon.ico", sizes: "32x32" },
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
        { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      ],
    },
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
