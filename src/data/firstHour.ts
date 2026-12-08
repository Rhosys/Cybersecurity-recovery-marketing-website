/**
 * The first-hour rules. Shown on the emergency pages and sent in the
 * acknowledgement email (api/ imports this file), so both always agree.
 * Plain module: no Astro or site imports.
 */
export const firstHour = {
  de: {
    title: 'Bis wir anrufen: die erste Stunde',
    steps: [
      'Betroffene Geräte vom Netz trennen: Kabel ziehen, WLAN aus. Nicht ausschalten.',
      'Backups vom Netz nehmen und Zugänge dazu sperren.',
      'Nicht über betroffene Postfächer oder Chats kommunizieren.',
      'Kein Kontakt mit Erpressern, keine Zahlung.',
      'Nichts löschen, nichts neu installieren, nichts zurücksetzen.',
      'Die Schadenhotline Ihrer Cyberversicherung informieren.',
      'Notieren, wer wann was bemerkt und getan hat.',
    ],
  },
  en: {
    title: 'Until we call: the first hour',
    steps: [
      'Disconnect affected devices: pull the cable, switch off Wi-Fi. Do not power them off.',
      'Take backups offline and lock access to them.',
      'Do not communicate through affected mailboxes or chats.',
      'No contact with extortionists, no payment.',
      'Delete nothing, reinstall nothing, reset nothing.',
      'Notify your cyber insurer’s claims hotline.',
      'Write down who noticed and did what, and when.',
    ],
  },
} as const;
