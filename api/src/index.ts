/** Lambda entry: wires the handler to DNS, SSM, SES and Discord. */
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import { SSMClient, GetParameterCommand } from '@aws-sdk/client-ssm';
import { site } from '../../src/config/site';
import { createHandler } from './handler';
import { createMxCheck } from './mx';
import { postDiscord } from './discord';
import { newRef } from './ref';

const env = (k: string, fallback?: string) => {
  const v = process.env[k] ?? fallback;
  if (v === undefined) throw new Error(`missing env ${k}`);
  return v;
};

const ses = new SESv2Client({ region: env('SES_REGION', 'eu-central-1') });
const ssm = new SSMClient({});
const mailFrom = env('MAIL_FROM', `Rhosys Incident Desk <${site.contact.desk}>`);

let webhook: Promise<string> | undefined;
const webhookUrl = () =>
  (webhook ??= ssm
    .send(new GetParameterCommand({ Name: env('DISCORD_WEBHOOK_PARAM'), WithDecryption: true }))
    .then((r) => r.Parameter?.Value ?? Promise.reject(new Error('webhook parameter empty')))
    .catch((e) => {
      webhook = undefined;
      throw e;
    }));

export const handler = createHandler({
  checkMx: createMxCheck(),
  alert: async (payload) => postDiscord(await webhookUrl(), payload),
  sendMail: async (m) => {
    await ses.send(
      new SendEmailCommand({
        FromEmailAddress: mailFrom,
        Destination: { ToAddresses: [m.to] },
        ReplyToAddresses: [m.replyTo],
        Content: { Simple: { Subject: { Data: m.subject, Charset: 'UTF-8' }, Body: { Text: { Data: m.text, Charset: 'UTF-8' } } } },
      }),
    );
  },
  newRef: () => newRef(),
  now: () => new Date(),
  log: (entry) => console.log(JSON.stringify(entry)),
  config: {
    siteUrl: site.url,
    originSecret: process.env.ORIGIN_SECRET || undefined,
    roleId: process.env.DISCORD_ROLE_ID || undefined,
    mail: {
      desk: env('DESK_EMAIL', site.contact.desk),
      siteUrl: site.url,
      responseMinutes: site.promises.responseMinutes,
      company: site.company.legalName,
      address: `${site.company.street}, ${site.company.postalCode} ${site.company.city}`,
    },
  },
});
