<!-- app/components/contact/ContactMessageForm.vue
     The small form inside "Stuur een bericht" on the Contact page: Onderwerp, Bericht and a "Versturen" button.
     There is no support service yet, so nothing is sent: after "Versturen" the form is emptied and a short note says
     that this was a demonstration.
     The fields have the same look as the other fields in GEAR (FormField, NotesField), with Dutch error messages.
     Usage: <ContactMessageForm /> -->
<script lang="ts">
export default defineComponent({
  data() {
    return {
      subject: "",
      message: "",
      // False until the user tries to send once. Errors are only shown after that, and then update while typing
      hasTriedToSend: false,
      // True after a "sent" message, until the user starts typing again
      isSent: false,
    };
  },
  computed: {
    // The error keys (texts in app/locales) per field, empty when the field is right
    subjectError(): string {
      return this.hasTriedToSend && this.subject.trim() === "" ? "contact.errors.subjectRequired" : "";
    },
    messageError(): string {
      return this.hasTriedToSend && this.message.trim() === "" ? "contact.errors.messageRequired" : "";
    },
    // True when something is typed that is not "sent" yet
    hasUnsavedChanges(): boolean {
      return this.subject.trim() !== "" || this.message.trim() !== "";
    },
    // The ids of the fields, so the labels and the errors can point to them. Fixed names, because this form is on the
    // page once, and fixed names are the same on the server and in the browser (no hydration mismatch)
    subjectId(): string {
      return "contact-subject";
    },
    messageId(): string {
      return "contact-message";
    },
  },
  watch: {
    // Tells the back button (TopBar) that there is a message that is not sent yet ($unsavedChanges,
    // app/plugins/unsaved-changes.ts). Then the back button first asks "Wijzigingen niet opgeslagen"
    hasUnsavedChanges(hasChanges: boolean) {
      this.$unsavedChanges.set(hasChanges);
      // Typing again after a "sent" message: the note about the last message goes away
      if (hasChanges) this.isSent = false;
    },
  },
  methods: {
    // "Versturen", or Enter in the Onderwerp field (that submits the <form>)
    send() {
      this.hasTriedToSend = true;
      // Put the cursor in the first empty field, so the user (and a screen reader) goes straight to it
      if (this.subjectError) {
        (this.$refs.subjectInput as HTMLInputElement).focus();
        return;
      }
      if (this.messageError) {
        (this.$refs.messageInput as HTMLTextAreaElement).focus();
        return;
      }
      // Nothing is really sent (no backend yet). Empty the form and show the note
      this.subject = "";
      this.message = "";
      this.hasTriedToSend = false;
      this.isSent = true;
    },
  },
});
</script>

<template>
  <!-- novalidate: the form checks the fields itself, so the messages are in Dutch and look like the rest of GEAR -->
  <form class="flex flex-col gap-4" novalidate @submit.prevent="send">
    <div class="flex flex-col gap-1">
      <label :for="subjectId" class="text-sm leading-5 font-normal text-navy">
        {{ $t("contact.subject") }}<span aria-hidden="true">*</span>
      </label>
      <input
        :id="subjectId"
        ref="subjectInput"
        v-model="subject"
        type="text"
        maxlength="100"
        required
        :placeholder="$t('contact.subjectPlaceholder')"
        :aria-invalid="subjectError !== ''"
        :aria-describedby="subjectError ? `${subjectId}-error` : undefined"
        class="h-9 w-full min-w-0 rounded-xl border bg-white px-3 text-sm font-normal text-navy placeholder:text-grey focus-visible:outline-2 focus-visible:outline-blue"
        :class="subjectError ? 'border-red' : 'border-sand'"
      >
      <p v-if="subjectError" :id="`${subjectId}-error`" class="text-sm leading-5 font-normal text-red">{{ $t(subjectError) }}</p>
    </div>

    <div class="flex flex-col gap-1">
      <label :for="messageId" class="text-sm leading-5 font-normal text-navy">
        {{ $t("contact.messageLabel") }}<span aria-hidden="true">*</span>
      </label>
      <!-- h-25 is 100px, the same height as NotesField. resize-none removes the little handle in the corner -->
      <textarea
        :id="messageId"
        ref="messageInput"
        v-model="message"
        maxlength="1000"
        required
        :placeholder="$t('contact.messagePlaceholder')"
        :aria-invalid="messageError !== ''"
        :aria-describedby="messageError ? `${messageId}-error` : undefined"
        class="h-25 w-full resize-none rounded-xl border bg-white p-3 text-sm leading-5 font-normal text-navy placeholder:text-grey focus-visible:outline-2 focus-visible:outline-blue"
        :class="messageError ? 'border-red' : 'border-sand'"
      />
      <p v-if="messageError" :id="`${messageId}-error`" class="text-sm leading-5 font-normal text-red">{{ $t(messageError) }}</p>
    </div>

    <!-- type="submit": the button submits the form, the same as pressing Enter in the Onderwerp field -->
    <PrimaryButton type="submit" :label="$t('contact.send')" icon="envelope" />

    <!-- The note after "Versturen". role="status": screen readers read it out loud when it appears -->
    <div role="status">
      <p v-if="isSent" class="flex items-start gap-2 text-sm leading-5 font-normal text-navy">
        <IconDisplay name="check" class="mt-0.5 size-4 shrink-0 text-blue" />
        <span><span class="font-semibold">{{ $t("contact.sentTitle") }}</span> {{ $t("contact.sentText") }}</span>
      </p>
    </div>
  </form>
</template>
