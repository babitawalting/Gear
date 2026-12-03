<!-- app/components/profile/ProfileAvatar.vue
     A blue circle with the initials of a person, from the Figma profile screens (RS for Ravi, BK for Ben Kampen).
     The name is always written next to the avatar, so the initials themselves are hidden from screen readers.
     With `photo` the circle shows the user's profile picture instead of the initials.
     Usage: <ProfileAvatar initials="RS" size="large" />
            <ProfileAvatar initials="RS" size="large" :photo="$profile.state.photo" />
            <ProfileAvatar initials="BK" size="medium" has-notification /> -->
<script lang="ts">
export default defineComponent({
  props: {
    // One or two letters, for example "RS"
    initials: { type: String, required: true },
    // "small" (32px, message screen), "medium" (36px, messages overview) or "large" (70px, profile card)
    size: { type: String, default: "medium" },
    // True shows a red dot at the top right, for example for an unread message (static for now)
    hasNotification: { type: Boolean, default: false },
    // Optional: the profile picture as a data URL (see app/utils/profilePhoto.ts). Empty shows the initials
    photo: { type: String, default: "" },
  },
  computed: {
    // The size of the circle and of the letters per size. The two custom sizes come from Figma (Tailwind has no class for them)
    sizeClasses(): string {
      const sizes: Record<string, string> = {
        small: "size-8 text-sm",
        medium: "size-9 text-base",
        large: "size-[70px] text-[28px]",
      };
      return sizes[this.size] ?? sizes.medium!;
    },
  },
});
</script>

<template>
  <!-- `relative` lets the notification dot sit on top of the circle -->
  <span
    class="relative flex shrink-0 items-center justify-center rounded-full bg-blue leading-none font-normal text-white"
    :class="sizeClasses"
  >
    <!-- A plain <img> instead of <NuxtImg>: the picture is a data URL from the browser storage, and NuxtImg's image
         service can only resize files that are on the server. object-cover fills the circle and keeps the proportions,
         rounded-full cuts it round. alt="": the name is written next to the avatar, so the picture is decoration -->
    <img v-if="photo !== ''" :src="photo" alt="" class="size-full rounded-full object-cover">
    <span v-else aria-hidden="true">{{ initials }}</span>
    <!-- Red dot (decoration). The component that uses the avatar says "ongelezen" in words for screen readers.
         ring-2 ring-white: a white edge around the dot, so it stays visible on the circle in every color theme
         (in the red theme the circle itself is red) -->
    <span
      v-if="hasNotification"
      class="absolute top-0.5 right-0.5 size-1.5 rounded-full bg-red ring-2 ring-white"
      aria-hidden="true"
    />
  </span>
</template>
