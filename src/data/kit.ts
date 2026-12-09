import type { Lang } from '../config/site';
import type { IncidentId } from './incidents';

/**
 * The emergency kit: free tools a company can run itself, to spot an attacker
 * or confirm its infrastructure is clean. Every entry links to the maker's
 * own page; commands are the documented ones.
 */
export type AreaId = 'identity' | 'endpoints' | 'perimeter' | 'email' | 'backups' | 'supply' | 'pqc';

type Text = string | Record<Lang, string>;
export const loc = (v: Text, lang: Lang): string => (typeof v === 'string' ? v : v[lang]);

export interface Tool {
  id: string;
  name: Text;
  by: Text;
  url: string;
  area: AreaId;
  /** Command or check to run. */
  cmd?: Text;
  does: Record<Lang, string>;
}

export const areas: Record<AreaId, Record<Lang, string>> = {
  identity: { de: 'Identitäten: Active Directory, Entra ID, Microsoft 365', en: 'Identity: Active Directory, Entra ID, Microsoft 365' },
  endpoints: { de: 'Server und Arbeitsplätze', en: 'Servers and workstations' },
  perimeter: { de: 'Perimeter und Schwachstellen', en: 'Perimeter and vulnerabilities' },
  email: { de: 'E-Mail', en: 'Email' },
  backups: { de: 'Sicherungen', en: 'Backups' },
  supply: { de: 'Lieferkette und Software', en: 'Supply chain and software' },
  pqc: { de: 'Post-Quanten-Bereitschaft', en: 'Post-quantum readiness' },
};

export const tools: Tool[] = [
  {
    id: 'pingcastle',
    name: 'PingCastle',
    by: 'PingCastle',
    url: 'https://www.pingcastle.com/',
    area: 'identity',
    cmd: 'PingCastle.exe --healthcheck --server firma.local',
    does: {
      de: 'Bewertet die Sicherheit von Active Directory: veraltete Protokolle, gefährliche Delegierungen, privilegierte Konten. Ergebnis als Bericht mit Risikowert.',
      en: 'Scores Active Directory security: legacy protocols, dangerous delegations, privileged accounts. Produces a report with a risk score.',
    },
  },
  {
    id: 'purple-knight',
    name: 'Purple Knight',
    by: 'Semperis',
    url: 'https://www.semperis.com/purple-knight/',
    area: 'identity',
    does: {
      de: 'Prüft Active Directory und Entra ID auf bekannte Schwachstellen und Spuren von Kompromittierung.',
      en: 'Checks Active Directory and Entra ID for known weaknesses and indicators of compromise.',
    },
  },
  {
    id: 'bloodhound',
    name: 'BloodHound Community Edition',
    by: 'SpecterOps',
    url: 'https://bloodhound.specterops.io/',
    area: 'identity',
    does: {
      de: 'Zeigt Angriffspfade zu Domain-Admin-Rechten als Graph: welche Konten, Gruppen und Rechner den Weg ebnen.',
      en: 'Shows attack paths to domain admin as a graph: which accounts, groups and machines open the way.',
    },
  },
  {
    id: 'hawk',
    name: 'Hawk',
    by: 'Open Source',
    url: 'https://github.com/T0pCyber/hawk',
    area: 'identity',
    cmd: 'Install-Module Hawk; Start-HawkTenantInvestigation',
    does: {
      de: 'Untersucht Microsoft 365: Weiterleitungen, Postfachregeln, Anmeldungen, Berechtigungen. Auch pro Benutzer mit Start-HawkUserInvestigation.',
      en: 'Investigates Microsoft 365: forwarding, mailbox rules, sign-ins, permissions. Per user with Start-HawkUserInvestigation.',
    },
  },
  {
    id: 'extractor',
    name: 'Microsoft-Extractor-Suite',
    by: 'Invictus Incident Response',
    url: 'https://microsoft-365-extractor-suite.readthedocs.io/en/latest/',
    area: 'identity',
    cmd: 'Install-Module Microsoft-Extractor-Suite',
    does: {
      de: 'Sichert Unified Audit Log, Anmeldeprotokolle, Postfachregeln und OAuth-Berechtigungen aus Microsoft 365 und Entra ID, bevor die Aufbewahrungsfrist sie löscht.',
      en: 'Collects the unified audit log, sign-in logs, mailbox rules and OAuth permissions from Microsoft 365 and Entra ID before retention deletes them.',
    },
  },
  {
    id: 'inbox-rules',
    name: { de: 'Postfachregeln prüfen', en: 'Check mailbox rules' },
    by: 'Exchange Online PowerShell',
    url: 'https://learn.microsoft.com/powershell/module/exchange/get-inboxrule',
    area: 'identity',
    cmd: 'Get-InboxRule -Mailbox name@firma.ch | fl Name,ForwardTo,RedirectTo,DeleteMessage,MoveToFolder',
    does: {
      de: 'Zeigt Regeln, die Mails weiterleiten, löschen oder verschieben. Das häufigste Zeichen eines übernommenen Postfachs.',
      en: 'Lists rules that forward, delete or move mail. The most common sign of a taken-over mailbox.',
    },
  },
  {
    id: 'velociraptor',
    name: 'Velociraptor',
    by: 'Rapid7, Open Source',
    url: 'https://docs.velociraptor.app/',
    area: 'endpoints',
    does: {
      de: 'Sammelt Spuren von vielen Rechnern gleichzeitig und sucht darin: Prozesse, Autostarts, Dateien, Ereignisprotokolle. Auch für die schnelle Beweissicherung.',
      en: 'Collects and hunts artefacts across many machines at once: processes, autostarts, files, event logs. Also for fast evidence collection.',
    },
  },
  {
    id: 'hayabusa',
    name: 'Hayabusa',
    by: 'Yamato Security, Open Source',
    url: 'https://github.com/Yamato-Security/hayabusa',
    area: 'endpoints',
    cmd: 'hayabusa csv-timeline -d C:\\Windows\\System32\\winevt\\Logs -o timeline.csv',
    does: {
      de: 'Erstellt aus Windows-Ereignisprotokollen eine Zeitachse und markiert Treffer von Sigma-Regeln: Anmeldungen, neue Dienste, gelöschte Protokolle.',
      en: 'Builds a timeline from Windows event logs and flags Sigma rule hits: logons, new services, cleared logs.',
    },
  },
  {
    id: 'chainsaw',
    name: 'Chainsaw',
    by: 'WithSecure, Open Source',
    url: 'https://labs.withsecure.com/tools/chainsaw',
    area: 'endpoints',
    does: {
      de: 'Durchsucht Ereignisprotokolle schnell mit Sigma-Regeln und eingebauten Erkennungen.',
      en: 'Hunts through event logs quickly with Sigma rules and built-in detections.',
    },
  },
  {
    id: 'thor-lite',
    name: 'THOR Lite',
    by: 'Nextron Systems',
    url: 'https://www.nextron-systems.com/thor-lite/',
    area: 'endpoints',
    does: {
      de: 'Kostenloser Scanner für YARA-Regeln und Indikatoren bekannter Angreifer auf einzelnen Systemen.',
      en: 'Free scanner for YARA rules and indicators of known attackers on individual systems.',
    },
  },
  {
    id: 'autoruns',
    name: 'Autoruns',
    by: 'Microsoft Sysinternals',
    url: 'https://learn.microsoft.com/sysinternals/downloads/autoruns',
    area: 'endpoints',
    cmd: 'autorunsc -a * -c -h -s -m > autoruns.csv',
    does: {
      de: 'Listet alles, was beim Start ausgeführt wird, mit Signaturprüfung. Unsignierte Einträge zuerst ansehen.',
      en: 'Lists everything that runs at startup, with signature checks. Look at unsigned entries first.',
    },
  },
  {
    id: 'nmap',
    name: 'Nmap',
    by: 'Open Source',
    url: 'https://nmap.org/',
    area: 'perimeter',
    cmd: { de: 'nmap -Pn -sV --top-ports 1000 <Ihre öffentlichen IPs>', en: 'nmap -Pn -sV --top-ports 1000 <your public IPs>' },
    does: {
      de: 'Zeigt, welche Dienste aus dem Internet erreichbar sind. Fernzugänge, Admin-Oberflächen und alte Versionen gehören nicht dazu.',
      en: 'Shows which services are reachable from the internet. Remote access, admin interfaces and old versions should not be.',
    },
  },
  {
    id: 'greenbone',
    name: 'Greenbone Community Edition',
    by: 'Greenbone, Open Source',
    url: 'https://greenbone.github.io/docs/latest/',
    area: 'perimeter',
    does: {
      de: 'Schwachstellenscanner (OpenVAS) für interne und externe Systeme.',
      en: 'Vulnerability scanner (OpenVAS) for internal and external systems.',
    },
  },
  {
    id: 'kev',
    name: 'Known Exploited Vulnerabilities',
    by: 'CISA',
    url: 'https://www.cisa.gov/known-exploited-vulnerabilities-catalog',
    area: 'perimeter',
    does: {
      de: 'Liste der Schwachstellen, die nachweislich ausgenutzt werden. Mit Ihrem Inventar abgleichen und diese zuerst schliessen.',
      en: 'List of vulnerabilities known to be exploited. Match it against your inventory and close these first.',
    },
  },
  {
    id: 'dmarc',
    name: 'SPF, DKIM, DMARC',
    by: 'DNS',
    url: 'https://www.rfc-editor.org/rfc/rfc7489',
    area: 'email',
    cmd: 'dig +short TXT _dmarc.firma.ch',
    does: {
      de: 'Zeigt Ihre DMARC-Richtlinie. Ziel ist p=reject: Fremde können dann nicht mehr in Ihrem Namen senden.',
      en: 'Shows your DMARC policy. The goal is p=reject: others can then no longer send in your name.',
    },
  },
  {
    id: 'immutability',
    name: { de: 'Unveränderlichkeit testen', en: 'Test immutability' },
    by: { de: 'Ihre Backup-Software', en: 'Your backup software' },
    url: 'https://www.ncsc.gov.uk/blog-post/offline-backups-in-an-online-world',
    area: 'backups',
    does: {
      de: 'Mit Administratorrechten versuchen, einen Test-Wiederherstellungspunkt zu löschen. Gelingt es, kann es auch der Angreifer. Danach eine Wiederherstellung in ein isoliertes Netz durchspielen und die Dauer messen.',
      en: 'Try to delete a test restore point with administrator rights. If you can, so can the attacker. Then run a restore into an isolated network and time it.',
    },
  },
  {
    id: 'no-more-ransom',
    name: 'No More Ransom',
    by: { de: 'Europol und Partner', en: 'Europol and partners' },
    url: 'https://www.nomoreransom.org/',
    area: 'backups',
    does: {
      de: 'Erkennt die Ransomware-Variante (Crypto Sheriff) und bietet freie Entschlüsselungswerkzeuge, wo es sie gibt. Vor jedem Versuch Kopien der verschlüsselten Dateien sichern.',
      en: 'Identifies the ransomware strain (Crypto Sheriff) and offers free decryptors where they exist. Back up copies of the encrypted files before any attempt.',
    },
  },
  {
    id: 'syft-grype',
    name: { de: 'Syft und Grype', en: 'Syft and Grype' },
    by: 'Anchore, Open Source',
    url: 'https://oss.anchore.com/docs/',
    area: 'supply',
    cmd: 'syft dir:. -o cyclonedx-json > sbom.json && grype sbom:sbom.json',
    does: {
      de: 'Erstellt eine Stückliste Ihrer Software (SBOM) und prüft sie auf bekannte Schwachstellen.',
      en: 'Builds a software bill of materials (SBOM) and checks it for known vulnerabilities.',
    },
  },
  {
    id: 'tls-pq',
    name: { de: 'TLS mit ML-KEM', en: 'TLS with ML-KEM' },
    by: 'OpenSSL 3.5',
    url: 'https://openssl-library.org/',
    area: 'pqc',
    cmd: 'openssl s_client -connect firma.ch:443 -groups X25519MLKEM768',
    does: {
      de: 'Prüft, ob Ihr Server die hybride Post-Quanten-Schlüsselvereinbarung aushandelt.',
      en: 'Checks whether your server negotiates hybrid post-quantum key exchange.',
    },
  },
  {
    id: 'ssh-pq',
    name: { de: 'SSH mit ML-KEM', en: 'SSH with ML-KEM' },
    by: 'OpenSSH',
    url: 'https://www.openssh.com/',
    area: 'pqc',
    cmd: 'ssh -vv server 2>&1 | grep "kex: algorithm"',
    does: {
      de: 'Zeigt das ausgehandelte Verfahren. Ziel: mlkem768x25519-sha256 (OpenSSH 10) oder sntrup761x25519-sha512.',
      en: 'Shows the negotiated method. Goal: mlkem768x25519-sha256 (OpenSSH 10) or sntrup761x25519-sha512.',
    },
  },
  {
    id: 'jwt-alg',
    name: { de: 'JWT-Algorithmus prüfen', en: 'Check the JWT algorithm' },
    by: 'Shell',
    url: 'https://www.rfc-editor.org/rfc/rfc7518',
    area: 'pqc',
    cmd: "echo $TOKEN | cut -d. -f1 | tr '_-' '/+' | base64 -d",
    does: {
      de: 'Zeigt den Header eines Tokens. RS256, ES256 und EdDSA sind nicht quantensicher; HS256 mit 256-Bit-Geheimnis schon.',
      en: 'Shows a token’s header. RS256, ES256 and EdDSA are not quantum-safe; HS256 with a 256-bit secret is.',
    },
  },
];

/** Which tools to reach for first, per incident type. */
export const kitByIncident: Record<IncidentId, string[]> = {
  bec: ['inbox-rules', 'hawk', 'extractor', 'dmarc'],
  ransomware: ['no-more-ransom', 'immutability', 'hayabusa', 'velociraptor'],
  'supply-chain': ['syft-grype', 'kev', 'autoruns', 'velociraptor'],
  insider: ['extractor', 'hayabusa', 'velociraptor'],
  unclear: ['thor-lite', 'autoruns', 'hayabusa', 'bloodhound', 'pingcastle'],
};

export const toolById = Object.fromEntries(tools.map((t) => [t.id, t])) as Record<string, Tool>;
