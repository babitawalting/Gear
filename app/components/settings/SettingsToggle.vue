<!-- app/components/settings/SettingsToggle.vue
     One setting that can be on or off: a card with a title, a short explanation and a switch on the right.
     The whole card is one button, so tapping anywhere on it flips the switch (a big touch target).
     role="switch" with aria-checked tells screen readers it is an on/off switch and whether it is on.
     Usage: <SettingsToggle v-model="$settings.state.showToasts" title="Meldingen na acties" description="..." /> -->
<script lang="ts">
export default defineComponent({
  props: {
    // True when the setting is on. With v-model the parent passes this in as `modelValue`
    modelValue: { type: Boolean, default: false },
    // The name of the setting and the line under it, in Dutch
    title: { type: String, required: true },
    description: { type: String, default: "" },
  },
  // Tells the parent the new value when the user flips the switch (this makes v-model work)
  emits: ["update:modelValue"],
});
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="modelValue"
    class="flex w-full items-center gap-4 rounded-xl border border-sand bg-white p-3 pl-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
    @click="$emit('update:modelValue', !modelValue)"
  >
    <span class="flex min-w-0 flex-1 flex-col">
      <span class="text-sm leading-5 font-semibold text-navy">{{ title }}</span>
      <span v-if="description" class="text-xs leading-4 font-normal text-grey">{{ description }}</span>
    </span>

    <!-- The switch itself: a blue track with a white circle on the right when on, a white track with a grey circle
         on the left when off. The circle slides with `translate` (transition-transform), so nothing else moves.
         aria-hidden: role="switch" on the button already tells screen readers the state -->
    <span
      aria-hidden="true"
      class="relative flex h-6 w-11 shrink-0 items-center rounded-xl border transition-colors duration-200 motion-reduce:transition-none"
      :class="modelValue ? 'border-blue bg-blue' : 'border-sand bg-white'"
    >
      <span
        class="absolute left-0.5 size-4.5 rounded-full transition-transform duration-200 motion-reduce:transition-none"
        :class="modelValue ? 'translate-x-5 bg-white' : 'translate-x-0 bg-grey'"
      />
    </span>
  </button>
</template>
