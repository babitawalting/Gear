// app/utils/profileUser.ts
// The personal details of the user (Profielinformatie), and the helpers that work with them.
// Nuxt auto-imports everything in app/utils, so pages and plugins can use these without an import.
// The details themselves are kept and saved by the profile plugin ($profile, app/plugins/profile.ts).

export interface ProfileUser {
  firstName: string;
  lastName: string;
  email: string;
  // Empty means the user has not filled it in yet
  phone: string;
  // A short personal line under the name, at most bioMaxLength characters. Written by the user, so it is not translated
  bio: string;
  // The profile picture as a "data URL": the image itself written as text ("data:image/jpeg;base64,..."), so it can be
  // saved in the browser storage like the other details. Empty means no picture: the avatar shows the initials
  photo: string;
}

// The longest biography the user can type, so a long text can't stretch the profile card
export const bioMaxLength = 100;

// The demo user of this prototype. Used until the user saves their own details
export const defaultProfileUser: ProfileUser = {
  firstName: "Ravi",
  lastName: "Santos",
  email: "ravi.santos@example.com",
  phone: "",
  bio: "Op weg naar de volgende stap",
  photo: "",
};

// "Ravi Santos"
export function profileFullName(user: ProfileUser): string {
  return `${user.firstName} ${user.lastName}`.trim();
}

// "RS": the first letter of the first name and of the last name, as capitals
export function profileInitials(user: ProfileUser): string {
  return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
}

// A simple e-mail check: something, an @, something, a dot, something, and no spaces (for example naam@domein.nl)
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// The characters a phone number may contain: digits, spaces, +, -, ( and )
const phonePattern = /^[0-9 +\-()]+$/;

// Checks the details the user typed. Returns an object with an error for every field that is not right,
// for example { email: "profileInformation.errors.emailInvalid" }. The values are keys of the texts in app/locales,
// so the page shows them with $t. An empty object means everything is right.
// Partial<Record<...>> means: an object that may have some of these keys
export function validateProfileUser(user: ProfileUser): Partial<Record<keyof ProfileUser, string>> {
  const errors: Partial<Record<keyof ProfileUser, string>> = {};
  if (user.firstName.trim() === "") errors.firstName = "profileInformation.errors.firstNameRequired";
  if (user.lastName.trim() === "") errors.lastName = "profileInformation.errors.lastNameRequired";
  if (user.email.trim() === "") {
    errors.email = "profileInformation.errors.emailRequired";
  } else if (!emailPattern.test(user.email.trim())) {
    errors.email = "profileInformation.errors.emailInvalid";
  }
  // The phone number is optional. When it is filled in, it needs only allowed characters and 10 to 15 digits
  const phone = user.phone.trim();
  const digitCount = phone.replace(/[^0-9]/g, "").length;
  if (phone !== "" && (!phonePattern.test(phone) || digitCount < 10 || digitCount > 15)) {
    errors.phone = "profileInformation.errors.phoneInvalid";
  }
  // The field itself stops at bioMaxLength (maxlength), this check is a safety net
  if (user.bio.trim().length > bioMaxLength) errors.bio = "profileInformation.errors.bioTooLong";
  return errors;
}
