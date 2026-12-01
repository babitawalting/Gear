// app/plugins/press-feedback.client.ts
// Visual feedback when the user taps a button, a link or a card anywhere in the app.
// A plugin is code Nuxt runs once when the app starts. ".client" in the file name: only in the browser, not on the server.
//
// There are two versions, so the team can test them against each other. Which one is used is set in app/app.config.ts
// (or with ?press=darken / ?press=shrink in the address, see there).
// - "darken": the item gets a little darker for a moment, then goes back to its own color
// - "shrink": the item shrinks a little and pops back, like a real button being pressed.
//   It uses `transform`, which only changes how the item is drawn, not the space it takes,
//   so nothing else on the page moves
//
// When the tap opens another page, the page change waits until the animation is finished (see router.beforeEach below).
//
// Works for every <button> and every link (<a>, which is what <NuxtLink> becomes), so pages and components don't
// have to do anything. Three attributes change what happens:
// - data-press-target on another element (for example a <label> row in a drawer): it gets the feedback like a button
// - data-press-card on a link: the link covers a whole card (the cards with the "after:inset-0" link),
//   so the card around it (<article>) gets the feedback instead of only the link text
// - data-press="off" on a button or link: no feedback (for example the start screen, which is one big link)

// How long each version takes, in milliseconds. Short, so the app still feels fast
const darkenDuration = 220;
const shrinkDuration = 260;

// The key under which a choice from the address (?press=shrink) is remembered in the browser
const storageKey = "gear-press-feedback";

export default defineNuxtPlugin((nuxtApp) => {
  // The page change waits for this promise. A promise is JavaScript's way to say "this will be ready later".
  // When nothing is animating it is already finished, so page changes are not slowed down
  let runningAnimation: Promise<unknown> = Promise.resolve();

  // Which version to use: a choice from the address (remembered in the browser), otherwise the one in app.config.ts
  function chosenVersion(): string {
    try {
      const fromAddress = new URLSearchParams(window.location.search).get("press");
      if (fromAddress === "default") {
        window.localStorage.removeItem(storageKey);
      } else if (fromAddress) {
        window.localStorage.setItem(storageKey, fromAddress);
      }
      return window.localStorage.getItem(storageKey) ?? useAppConfig().pressFeedback;
    } catch {
      // The browser storage can be blocked. Then we just use the setting in app.config.ts
      return useAppConfig().pressFeedback;
    }
  }

  // Plays the feedback on one element and returns the animation, so the page change can wait for it.
  // element.animate() is built into the browser (the Web Animations API): it moves from keyframe to keyframe.
  // "offset" is the moment of a keyframe, from 0 (start) to 1 (end)
  function playFeedback(element: HTMLElement, version: string): Animation | undefined {
    // People who turned on "reduce motion" on their phone or computer don't get the shrinking movement,
    // they get the darker color instead (that is not a movement)
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (version === "shrink" && !reduceMotion) {
      return element.animate(
        [
          { transform: "scale(1)" },
          // Pressed in: 5% smaller
          { transform: "scale(0.95)", offset: 0.35 },
          // Pops back a tiny bit too far (2% bigger), which makes it feel springy
          { transform: "scale(1.02)", offset: 0.7 },
          { transform: "scale(1)" },
        ],
        { duration: shrinkDuration, easing: "ease-out" },
      );
    }
    if (version === "darken" || version === "shrink") {
      return element.animate(
        [
          { filter: "brightness(1)" },
          // brightness(0.92) makes every color 8% darker: off-white becomes light grey, blue becomes darker blue
          { filter: "brightness(0.92)", offset: 0.35 },
          { filter: "brightness(0.92)", offset: 0.7 },
          { filter: "brightness(1)" },
        ],
        { duration: darkenDuration, easing: "ease-out" },
      );
    }
    // "off" (or an unknown value): no feedback
    return undefined;
  }

  // Listen to every tap (click) on the whole page. `capture: true` lets us see the tap before the link or button
  // handles it, so the animation has started before the page change begins
  document.addEventListener(
    "click",
    (event) => {
      // The button or link that was tapped (the tap can be on an icon or text inside it, closest() walks up to it)
      const control = (event.target as HTMLElement | null)?.closest<HTMLElement>("a, button, [data-press-target]");
      if (!control || control.dataset.press === "off" || control.matches(":disabled, [aria-disabled='true']")) {
        return;
      }
      // A link that covers a whole card: the card gets the feedback
      const target = control.hasAttribute("data-press-card") ? (control.closest<HTMLElement>("article") ?? control) : control;
      // Tapping a <label> also sends a second click to the checkbox or radio inside it. That second click must not
      // start the feedback again, so we skip an element that is already playing it
      if (target.getAnimations().some((animation) => animation.id === "press-feedback")) {
        return;
      }
      const animation = playFeedback(target, chosenVersion());
      if (animation) {
        // The name of the animation, so we can find it again (see above)
        animation.id = "press-feedback";
        // .finished is a promise that is ready when the animation ends. catch(): an interrupted animation is fine too
        runningAnimation = animation.finished.catch(() => {});
      }
    },
    { capture: true },
  );

  // router.beforeEach runs before every page change. When it gives back a promise, the router waits for it.
  // So a page change that starts with a tap waits until the feedback has finished playing
  nuxtApp.$router.beforeEach(() => runningAnimation.then(() => undefined));
});
