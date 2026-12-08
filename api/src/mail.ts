/**
 * Plain-text mails: the acknowledgement to the reporter and the internal copy
 * to the desk. Plain text on purpose: nothing to render, nothing to inject.
 */
import { firstHour } from '../../src/data/firstHour';
import type { Report } from './validate';
import type { MxState } from './mx';

export interface Mail {
  to: string;
  replyTo: string;
  subject: string;
  text: string;
}

export interface MailConfig {
  desk: string;
  siteUrl: string;
  responseMinutes: number;
  company: string;
  address: string;
}

export function acknowledgement(r: Report, ref: string, cfg: MailConfig): Mail {
  const steps = firstHour[r.lang].steps.map((s, i) => `${i + 1}. ${s}`).join('\n');
  if (r.lang === 'de') {
    return {
      to: r.email,
      replyTo: cfg.desk,
      subject: `Meldung eingegangen – Fall ${ref}`,
      text: `Guten Tag

Ihre Meldung ist bei uns eingegangen.

Fallnummer: ${ref}

Ein Responder meldet sich innert ${cfg.responseMinutes} Minuten bei Ihnen, telefonisch, falls Sie eine Nummer angegeben haben, sonst per E-Mail. Bitte nennen Sie die Fallnummer bei jedem Kontakt.

${firstHour.de.title}
${steps}

Ergänzungen: Antworten Sie auf diese E-Mail oder schreiben Sie an ${cfg.desk}.
Ist dieses Postfach selbst betroffen, nutzen Sie eine andere Adresse: Der Angreifer liest sonst mit.

Rhosys Incident Desk
${cfg.desk}
${cfg.siteUrl}/de/notfall/

${cfg.company}, ${cfg.address}
`,
    };
  }
  return {
    to: r.email,
    replyTo: cfg.desk,
    subject: `Report received – case ${ref}`,
    text: `Hello

Your report has reached us.

Case number: ${ref}

A responder will contact you within ${cfg.responseMinutes} minutes, by phone if you gave a number, otherwise by email. Please quote the case number every time you contact us.

${firstHour.en.title}
${steps}

To add information, reply to this email or write to ${cfg.desk}.
If this mailbox is itself affected, use a different address: the attacker may be reading it.

Rhosys Incident Desk
${cfg.desk}
${cfg.siteUrl}/en/emergency/

${cfg.company}, ${cfg.address}
`,
  };
}

export function deskCopy(r: Report, ref: string, mx: MxState, supplement: boolean, cfg: MailConfig): Mail {
  const line = (k: string, v?: string) => (v ? `${k.padEnd(10)} ${v}\n` : '');
  return {
    to: cfg.desk,
    replyTo: r.email,
    subject: `[${ref}] ${supplement ? 'Update' : 'New'}: ${r.type} · ongoing: ${r.ongoing} · ${r.domain}`,
    text:
      line('Case', ref) +
      line('Email', `${r.email} (MX: ${mx})`) +
      line('Name', r.name) +
      line('Company', r.company) +
      line('Phone', r.phone) +
      line('Type', r.type) +
      line('Ongoing', r.ongoing) +
      line('Insurer', r.insurer) +
      line('Language', r.lang) +
      line('Form', r.source) +
      (r.message ? `\n${r.message}\n` : '') +
      `\nReply to this email to answer the reporter directly.\n`,
  };
}
