<!-- app/layouts/default.vue -->
<!-- A layout wraps every page. Nuxt puts the current page where <slot /> is. -->
<script lang="ts">
import type { RouteMeta } from "vue-router";

export default defineComponent({
  // setup() is only used for Nuxt's useState: a value shared with app/middleware/page-transitions.global.ts.
  // "shownPagePath" is the address of the page that is really on the screen. During a page animation the old page
  // is still on the screen for a moment while the address ($route) already belongs to the new page.
  // The middleware changes shownPagePath when the new page starts to come in. There is no Options API version of useState
  setup() {
    return { shownPagePath: useState<string>("shownPagePath", () => useRoute().path) };
  },
  computed: {
    // The settings (definePageMeta) of the page that is on the screen now. $router.resolve() finds the page of an address.
    // The top bar and the navigation bar follow this instead of $route, so they only appear (or disappear)
    // when the new page is really shown, not while the old page is fading out
    shownPageMeta(): RouteMeta {
      return this.$router.resolve(this.shownPagePath).meta;
    },
    // The look of the bubbles behind the page: "start", "pin" or "page" (the normal look of all other pages).
    // A page chooses it with definePageMeta({ bubbleBackground: "pin" }). This follows $route right away,
    // so the bubbles already start flowing to their new places while the old page fades out
    bubbleBackgroundMode(): string {
      return (this.$route.meta.bubbleBackground as string | undefined) ?? "page";
    },
    // Every page shows the top bar (back button, logo, account), unless it sets definePageMeta({ topBar: false })
    // (the start and PIN screens come before the user is logged in, so they have no top bar)
    showTopBar(): boolean {
      return this.shownPageMeta.topBar !== false;
    },
    // The navigation bar is the other way around: it is hidden, unless the page sets definePageMeta({ bottomNav: true }).
    // Only the home, profile, kluis, plans overview and shared plans (Gedeeld) pages turn it on.
    showBottomNav(): boolean {
      return this.shownPageMeta.bottomNav === true;
    },
    // The height the navigation bar covers at the bottom of the screen: 60px bar + 19px space under it.
    // It is saved in the CSS variable --bottom-nav-space, so the page and sticky buttons can stay above the bar.
    // Without the bar it is 0px, so nothing changes on the other pages.
    bottomNavSpace(): string {
      return this.showBottomNav ? "79px" : "0px";
    },
  },
});
</script>

<template>
  <div class="isolate min-h-screen bg-white" :style="{ '--bottom-nav-space': bottomNavSpace }">
    <!-- isolate (on the div above): the background bubbles (-z-10) stay behind the page content, but in front of this white color.
         The layout stays on the screen while the page changes, so the bubbles stay too and can flow to their new places -->
    <BubbleBackground :mode="bubbleBackgroundMode" />
    <!-- One phone-width column (402px, the Figma frame) with 24px side margins.
         flex-col: the top bar and the page are stacked, and the page (flex-1) fills the height that is left.
         That is why pages use flex-1 instead of min-h-screen.
         pb-[var(--bottom-nav-space)]: extra space at the bottom, so the last content can scroll above the navigation bar -->
    <div class="mx-auto flex min-h-screen w-full max-w-[402px] flex-col px-6 pb-[var(--bottom-nav-space)] md:border-x md:border-sand">
      <!-- <Transition> is Vue's way to animate something that appears or disappears (v-if).
           "bar-fade" (in app/assets/css/main.css): the top bar fades in together with the page, for example after the PIN -->
      <Transition name="bar-fade">
        <header v-if="showTopBar">
          <!-- The initials and the picture in the account button come from the profile plugin ($profile, app/plugins/profile.ts),
               so they change as soon as the user saves new details on Profielinformatie -->
          <TopBar :user-initials="$profile.initials()" :user-photo="$profile.state.photo" />
        </header>
      </Transition>
      <main class="flex flex-1 flex-col">
        <slot />
      </main>
    </div>
    <Transition name="bar-fade">
      <BottomNav v-if="showBottomNav" />
    </Transition>
    <!-- The short message at the top that confirms what the user just did. Pages show it with this.$toast.show(...)
         (app/plugins/toast.ts). It is here in the layout, so it stays visible while the next page opens -->
    <AppToast
      :open="$toast.state.isOpen"
      :title="$toast.state.title"
      :message="$toast.state.message"
      :message-title="$toast.state.messageTitle"
      :to="$toast.state.to"
      @close="$toast.close()"
    />
  </div>
</template>
