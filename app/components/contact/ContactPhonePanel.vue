<!-- app/components/contact/ContactPhonePanel.vue
     The content inside "Telefoon" on the Contact page: the phone number, the opening hours and a "Bel ons" button.
     GEAR has no phone line yet, so the number is an example and "Bel ons" does not call: it shows a short note that this
     is a demonstration.
     Usage: <ContactPhonePanel /> -->
<script lang="ts">
export default defineComponent({
  data() {
    return {
      // An example number, not a real one (012 is not a Dutch area code). Replace it when GEAR has a real phone line
      phoneNumber: "012 345 6789",
      // True after "Bel ons" was tapped
      hasTriedToCall: false,
    };
  },
  methods: {
    // A real version would open the phone app with a link like tel:0123456789. Here it only shows the demo note
    simulateCall() {
      this.hasTriedToCall = true;
    },
  },
});
</script>

<template>
  <div class="flex flex-col gap-4">
    <!-- A <dl> (description list): pairs of a label (dt) and its value (dd), for screen readers too -->
    <dl class="flex flex-col gap-3">
      <div class="flex flex-col">
        <dt class="text-sm leading-5 font-normal text-grey">{{ $t("contact.phoneNumberLabel") }}</dt>
        <dd class="text-base leading-6 font-semibold text-navy">{{ phoneNumber }}</dd>
      </div>
      <div class="flex flex-col">
        <dt class="text-sm leading-5 font-normal text-grey">{{ $t("contact.hoursLabel") }}</dt>
        <dd class="text-base leading-6 font-semibold text-navy">{{ $t("contact.phoneText") }}</dd>
      </div>
    </dl>

    <PrimaryButton :label="$t('contact.call')" icon="phone" @click="simulateCall" />

    <!-- The note after "Bel ons". role="status": screen readers read it out loud when it appears -->
    <div role="status">
      <p v-if="hasTriedToCall" class="text-sm leading-5 font-normal text-navy">{{ $t("contact.callDemo") }}</p>
    </div>
  </div>
</template>
