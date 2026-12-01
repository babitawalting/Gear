<script lang="ts">
export default defineComponent({
  // setup() is only used for Nuxt's useHead, which sets <html lang="nl"> (or "en") for the whole site.
  // lang is a function, so it follows the language chosen in Instellingen ($settings, app/plugins/settings.ts)
  setup() {
    const { $settings } = useNuxtApp();
    useHead({ htmlAttrs: { lang: () => $settings.state.language } });
  },
});
</script>

<template>
  <div>
    <!-- Announces page changes to screen readers -->
    <NuxtRouteAnnouncer />
    <!-- The layout (app/layouts/default.vue) wraps the current page -->
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
