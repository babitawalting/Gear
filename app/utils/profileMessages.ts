// app/utils/profileMessages.ts
// Static example messages for the profile screens, copied from the Figma designs "Profiel berichtenoverzicht V3" and "Profiel bericht V3".
// There is no real messaging system yet: no API and no database. Only the replies of the user are saved, in the browser
// (see "Replies" below). Later only this file has to change.
// Nuxt auto-imports everything in app/utils, so pages can use these values and functions without an import.

// The plan a message is about, shown as "Gerelateerd plan" on the message screen
export interface ProfileMessagePlan {
  title: string;
  // Name of the icon in the blue square, see app/utils/icons.ts
  icon: string;
  // Percentage completed, from 0 to 100
  progress: number;
}

// One message in the inbox
export interface ProfileMessage {
  // Part of the address: id "1" opens /profile/messages/1
  id: string;
  senderName: string;
  senderInitials: string;
  // The company of the sender, shown as a blue label
  senderCompany: string;
  subject: string;
  // The date as the user reads it ("5 nov 2026") and as a machine reads it ("2026-11-05", for the <time> element)
  dateLabel: string;
  dateIso: string;
  // True shows the red dot: the user has not read the message yet. Static for now, opening the message does not change it
  isUnread: boolean;
  relatedPlan: ProfileMessagePlan;
  // The message text, one item per paragraph. "\n" is a new line inside a paragraph
  paragraphs: string[];
}

export const profileMessages: ProfileMessage[] = [
  {
    id: "1",
    senderName: "Ben Kampen",
    senderInitials: "BK",
    senderCompany: "Scaleway",
    subject: "Uitnodiging kennismakingsgesprek",
    dateLabel: "5 nov 2026",
    dateIso: "2026-11-05",
    isUnread: true,
    relatedPlan: { title: "Software developer", icon: "industry", progress: 100 },
    paragraphs: [
      "Beste Ravi,",
      "We hebben jouw sollicitatie voor de functie software developer goed ontvangen en nodigen wij je hierbij uit voor een kennismakingsgesprek.",
      "De gesprekken staan gepland voor 10 en 12 november, komt dit uit?",
      "Wij horen het graag.",
      "Met vriendelijke groet,\nBen Hoogakkers\nRecruiter bij Scaleway",
    ],
  },
];

// True when at least one message is unread. The profile page uses it for the red dot on "Berichten"
export function hasUnreadProfileMessages(): boolean {
  return profileMessages.some((message) => message.isUnread);
}

// The message with this id, or undefined when there is no such message
export function findProfileMessage(id: string): ProfileMessage | undefined {
  return profileMessages.find((message) => message.id === id);
}

// ---- Replies ("Beantwoorden") ----
// There is no server yet, so the replies of the user are saved in the browser (localStorage), per message.
// They stay after a reload, and the message screen shows them under the message, in the same box.

// One reply of the user
export interface ProfileMessageReply {
  text: string;
  // When it was sent, as a machine reads it ("2026-12-03T10:15:00.000Z"), for the <time> element and for sorting
  sentAt: string;
}

// The key under which all replies are saved in the browser: one list of replies per message id
const repliesStorageKey = "gear-message-replies";

// All saved replies: { "1": [reply, reply], ... }. An empty object when nothing is saved (or the storage can't be read)
function loadAllReplies(): Record<string, ProfileMessageReply[]> {
  try {
    return JSON.parse(window.localStorage.getItem(repliesStorageKey) ?? "{}");
  } catch {
    return {};
  }
}

// The replies to one message, oldest first
export function loadMessageReplies(messageId: string): ProfileMessageReply[] {
  return loadAllReplies()[messageId] ?? [];
}

// Saves a new reply to a message and gives it back, so the page can show it straight away
export function addMessageReply(messageId: string, text: string): ProfileMessageReply {
  const reply: ProfileMessageReply = { text, sentAt: new Date().toISOString() };
  const allReplies = loadAllReplies();
  allReplies[messageId] = [...(allReplies[messageId] ?? []), reply];
  try {
    window.localStorage.setItem(repliesStorageKey, JSON.stringify(allReplies));
  } catch {
    // The storage is full or blocked (for example in a private window): the reply is still shown until the page is left
  }
  return reply;
}

// The date and time of a reply as the user reads it: "3 dec 2026, 10:15" (Dutch) or "3 Dec 2026, 10:15" (English)
export function formatReplyDate(sentAt: string, language: string = "nl"): string {
  return new Intl.DateTimeFormat(language === "en" ? "en-GB" : "nl-NL", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(sentAt));
}

// ---- Searching ----
// True when the message fits what the user typed in the search field of Berichten.
// It looks at the name of the sender ("Ben Kampen"), the company ("Scaleway") and the subject. Upper and lower case
// don't matter. An empty search fits every message
export function messageMatchesSearch(message: ProfileMessage, search: string): boolean {
  const searchText = search.trim().toLowerCase();
  if (searchText === "") return true;
  return [message.senderName, message.senderCompany, message.subject].some((text) => text.toLowerCase().includes(searchText));
}
