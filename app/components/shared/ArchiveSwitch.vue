<!-- app/components/shared/ArchiveSwitch.vue
     A switch between two (or more) options next to each other, each with a text and an optional icon,
     for example "Overzicht" and "Archief" on the plans overview, or the choices on the settings page.
     The blue highlight is one block behind the buttons: when the user picks another option, it slides over to it.
     Usage: <ArchiveSwitch v-model="view" :options="[{ value: 'overview', labelKey: 'plans.overview', icon: 'file-lines' }, ...]" label="Weergave plannen" />
     The page decides what to show for the chosen value. -->
<script lang="ts">
import type { PropType } from "vue";

export default defineComponent({
  props: {
    // The value of the current choice. With v-model the parent passes this in as `modelValue`
    modelValue: { type: String, default: "" },
    // The options: a list of { value, labelKey, icon }. labelKey is the key of the text in app/locales (shown with $t). The icon is optional, the name of an icon of IconDisplay
    options: { type: Array as PropType<{ value: string; labelKey: string; icon?: string }[]>, required: true },
    // Text for screen readers that says what the switch is for, in Dutch
    label: { type: String, required: true },
  },
  // Tells the parent when the user picks the other option (this makes v-model work)
  emits: ["update:modelValue"],
  computed: {
    // The place of the chosen option in the list: 0 for the first, 1 for the second. -1 when nothing is chosen
    selectedIndex(): number {
      return this.options.findIndex((option) => option.value === this.modelValue);
    },
    // Where the blue highlight is. It is exactly as wide as one button (100% divided by the number of options).
    // translateX(100%) moves it one whole button to the right, so option 2 is at 100%, option 3 at 200%, and so on
    // The options share the width evenly: "repeat(3, 1fr)" makes 3 columns of the same width for 3 options
    gridStyle(): Record<string, string> {
      return { gridTemplateColumns: `repeat(${this.options.length}, 1fr)` };
    },
    highlightStyle(): Record<string, string> {
      return {
        width: `${100 / this.options.length}%`,
        transform: `translateX(${this.selectedIndex * 100}%)`,
      };
    },
  },
});
</script>

<template>
  <!-- role="group" with a label tells screen readers these buttons belong together.
       relative: the blue highlight is placed inside this element -->
  <div
    role="group"
    :aria-label="label"
    class="relative grid rounded-xl border border-sand bg-white"
    :style="gridStyle"
  >
    <!-- The blue highlight behind the chosen button. Changing `transform` (see highlightStyle) slides it over,
         transition-transform + duration-300 + ease-out make that slide take 0.3s and slow down at the end.
         transform only moves how it is drawn, so nothing around it moves.
         aria-hidden: it is decoration only, aria-pressed on the buttons tells screen readers which one is chosen -->
    <div
      v-if="selectedIndex >= 0"
      aria-hidden="true"
      class="absolute inset-y-0 left-0 rounded-xl bg-blue transition-transform duration-300 ease-out motion-reduce:transition-none"
      :style="highlightStyle"
    />
    <!-- relative: the buttons are drawn on top of the highlight.
         transition-colors: the text and icon fade from grey to white (and back) while the highlight slides in -->
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :aria-pressed="modelValue === option.value"
      class="relative flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-normal transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-blue motion-reduce:transition-none"
      :class="modelValue === option.value ? 'text-white' : 'text-grey'"
      @click="$emit('update:modelValue', option.value)"
    >
      <IconDisplay v-if="option.icon" :name="option.icon" class="size-5.5" />
      {{ $t(option.labelKey) }}
    </button>
  </div>
</template>
