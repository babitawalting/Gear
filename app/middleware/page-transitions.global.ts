// app/middleware/page-transitions.global.ts
// Chooses the animation for every page change, in one place.
// A route middleware is a function Nuxt runs before every page change ("to" is the new page, "from" the old one).
// ".global" in the file name makes Nuxt run it for every page, without adding it to the pages.
//
// The page animations themselves (the CSS classes) are in app/assets/css/main.css.
// Behind the pages the bubbles flow to their new places by themselves (app/components/shared/BubbleBackground.vue).

// The page changes that are animated. All other page changes stay instant for now.
// - "zoom-fade": the old page zooms in a little and fades out, then the new page fades in
// - "fade":      the old page fades out, then the new page fades in (used for going back)
const pageTransitions = [
  { from: "/", to: "/pin", name: "zoom-fade" },
  { from: "/pin", to: "/home", name: "zoom-fade" },
  { from: "/pin", to: "/", name: "fade" },
];

export default defineNuxtRouteMiddleware((to, from) => {
  // useState is Nuxt's way to share a value between files. The layout reads "shownPagePath" to know which page is
  // really on the screen, and shows the top bar and the navigation bar of that page (see app/layouts/default.vue)
  const shownPagePath = useState<string>("shownPagePath", () => to.path);

  const match = pageTransitions.find((transition) => transition.from === from.path && transition.to === to.path);
  if (!match) {
    // No animation: the new page is shown right away, so the bars can change right away too
    to.meta.pageTransition = false;
    from.meta.pageTransition = false;
    shownPagePath.value = to.path;
    return;
  }

  const pageTransition = {
    name: match.name,
    // "out-in": first the old page leaves, then the new page comes in
    mode: "out-in" as const,
    // Vue calls this when the new page starts to come in (after the old page has faded out).
    // Only then the bars of the new page appear, so they fade in together with it and never show over the old page
    onBeforeEnter: () => {
      shownPagePath.value = to.path;
    },
  };
  // Vue takes the leave animation from the old page and the enter animation from the new page,
  // so both pages get the same setting for this page change
  to.meta.pageTransition = pageTransition;
  from.meta.pageTransition = pageTransition;
});
