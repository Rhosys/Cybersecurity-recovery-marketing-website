/**
 * Progressive enhancement for every form[data-intake].
 * Without JavaScript the form posts to /api/incident and the API redirects to
 * the "sent" page. With it: inline MX check, typo hints, and an in-place
 * confirmation with the case number. User input is only ever written with
 * textContent.
 */

interface Messages {
  checking: string;
  mxOk: string;
  mxNone: string;
  mxUnknown: string;
  invalid: string;
  suggest: string;
  successTitle: string;
  successRef: string;
  successBody: string;
  successMore: string;
  failTitle: string;
  failBody: string;
  rateLimited: string;
  desk: string;
  more: string;
  sent: string;
}

const EMAIL = /^[^\s@"<>()[\],;:]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const CASE_KEY = 'rx-case';

/** Mail domains common in Switzerland and Germany, for "did you mean". */
const COMMON = [
  'gmail.com', 'outlook.com', 'hotmail.com', 'icloud.com', 'yahoo.com', 'protonmail.com', 'proton.me',
  'bluewin.ch', 'gmx.ch', 'gmx.net', 'gmx.de', 'hispeed.ch', 'sunrise.ch', 'swissonline.ch',
  'web.de', 't-online.de',
];

export const isEmail = (v: string): boolean => v.length <= 254 && EMAIL.test(v);

const distance = (a: string, b: string): number => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
};

export const suggestDomain = (domain: string): string | null => {
  if (COMMON.includes(domain)) return null;
  let best: string | null = null;
  let bestD = 3;
  for (const c of COMMON) {
    const dd = distance(domain, c);
    if (dd > 0 && dd < bestD) {
      best = c;
      bestD = dd;
    }
  }
  return best;
};

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};

function readMessages(lang: string): Messages | null {
  const node = document.getElementById(`intake-msg-${lang}`);
  if (!node?.textContent) return null;
  try {
    return JSON.parse(node.textContent) as Messages;
  } catch {
    return null;
  }
}

function setup(form: HTMLFormElement, msg: Messages, loadedAt: number) {
  const email = form.querySelector<HTMLInputElement>('input[name="email"]');
  if (!email) return;
  // Without JavaScript the browser validates; with it, we do (with better messages).
  form.noValidate = true;
  const statusId = (email.getAttribute('aria-describedby') ?? '').split(' ')[0];
  const status = statusId ? document.getElementById(statusId) : null;
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const ok = form.querySelector<HTMLElement>('[data-result="ok"]');
  const fail = form.querySelector<HTMLElement>('[data-result="fail"]');
  let checkedDomain = '';
  let checkedState: 'ok' | 'none' | 'unknown' | '' = '';

  const setStatus = (state: '' | 'ok' | 'bad', text: string, fix?: string) => {
    if (!status) return;
    status.dataset.state = state;
    status.replaceChildren(document.createTextNode(text));
    if (fix) {
      const local = email.value.trim().split('@')[0];
      const btn = el('button', undefined, `${local}@${fix}`);
      btn.type = 'button';
      btn.addEventListener('click', () => {
        email.value = `${local}@${fix}`;
        email.focus();
        void check();
      });
      status.append(document.createTextNode(` ${msg.suggest} `), btn, document.createTextNode('?'));
    }
    email.setAttribute('aria-invalid', state === 'bad' ? 'true' : 'false');
  };

  const check = async (): Promise<'ok' | 'bad' | 'unknown'> => {
    const value = email.value.trim();
    if (!value) {
      setStatus('', '');
      return 'bad';
    }
    if (!isEmail(value)) {
      setStatus('bad', msg.invalid);
      return 'bad';
    }
    const domain = value.split('@')[1].toLowerCase();
    const fix = suggestDomain(domain) ?? undefined;
    if (domain === checkedDomain && checkedState) {
      return checkedState === 'none' ? 'bad' : checkedState === 'ok' ? 'ok' : 'unknown';
    }
    setStatus('', msg.checking);
    try {
      const res = await fetch(`/api/email-check?domain=${encodeURIComponent(domain)}`, {
        headers: { accept: 'application/json' },
      });
      if (!res.ok) throw new Error(String(res.status));
      const body = (await res.json()) as { mx: 'ok' | 'none' | 'unknown' };
      checkedDomain = domain;
      checkedState = body.mx;
      if (body.mx === 'ok') {
        setStatus('ok', msg.mxOk, fix);
        return 'ok';
      }
      if (body.mx === 'none') {
        setStatus('bad', msg.mxNone, fix);
        return 'bad';
      }
      setStatus('', msg.mxUnknown, fix);
      return 'unknown';
    } catch {
      // API not reachable (e.g. local preview): never block a report on it.
      setStatus('', '', fix);
      return 'unknown';
    }
  };

  email.addEventListener('change', () => void check());
  email.addEventListener('blur', () => void check());
  email.addEventListener('input', () => {
    if (email.getAttribute('aria-invalid') === 'true') setStatus('', '');
  });

  const busy = (on: boolean) => {
    if (!button) return;
    button.disabled = on;
    button.setAttribute('aria-busy', String(on));
    const label = on ? button.dataset.sending : button.dataset.label;
    if (label && button.firstChild) button.firstChild.textContent = label;
  };

  const showFail = (text: string) => {
    if (!fail) return;
    const a = el('a', undefined, msg.desk);
    a.href = `mailto:${msg.desk}?subject=${encodeURIComponent('Incident')}`;
    fail.replaceChildren(el('h3', undefined, msg.failTitle), el('p'));
    fail.lastElementChild!.append(document.createTextNode(`${text} `), a, document.createTextNode('.'));
    fail.hidden = false;
    fail.focus();
  };

  const showOk = (ref: string, address: string) => {
    if (!ok) return;
    const refRow = el('p', 'result-ref');
    refRow.append(el('span', 'label', msg.successRef), el('span', 'num', ref));
    const parts: Node[] = [el('h3', undefined, msg.successTitle), refRow, el('p', undefined, msg.successBody.replace('{email}', address))];
    if (form.dataset.more) {
      const more = el('a', 'link-arrow', msg.successMore);
      more.href = form.dataset.more;
      const p = el('p');
      p.append(more);
      parts.push(p);
    }
    ok.replaceChildren(...parts);
    for (const child of Array.from(form.children)) {
      if (child !== ok && !(child instanceof HTMLInputElement && child.type === 'hidden')) (child as HTMLElement).hidden = true;
    }
    ok.hidden = false;
    ok.focus();
    try {
      sessionStorage.setItem(CASE_KEY, JSON.stringify({ ref, email: address }));
    } catch {
      /* ignore */
    }
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (fail) fail.hidden = true;
    if (form.querySelector<HTMLInputElement>('input[name="website"]')?.value) return;
    const verdict = await check();
    if (verdict === 'bad') {
      if (!email.value.trim()) setStatus('bad', msg.invalid);
      email.focus();
      return;
    }
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    data.email = email.value.trim();
    data.t = String(Math.round(performance.now() - loadedAt));
    busy(true);
    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.status === 422) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setStatus('bad', body.error === 'mx' ? msg.mxNone : msg.invalid);
        email.focus();
        return;
      }
      if (res.status === 429) return showFail(msg.rateLimited);
      if (!res.ok) throw new Error(String(res.status));
      const body = (await res.json()) as { ref: string };
      showOk(body.ref, data.email);
    } catch {
      showFail(msg.failBody);
    } finally {
      busy(false);
    }
  });
}

/** On the full form, continue a case started with the one-field form. */
function resumeCase(form: HTMLFormElement, lang: string) {
  let saved: { ref?: string; email?: string } | null = null;
  try {
    saved = JSON.parse(sessionStorage.getItem(CASE_KEY) ?? 'null');
  } catch {
    saved = null;
  }
  if (!saved?.ref) return;
  const ref = form.querySelector<HTMLInputElement>('input[name="ref"]');
  const email = form.querySelector<HTMLInputElement>('input[name="email"]');
  const note = form.querySelector<HTMLElement>('[data-case-note]');
  if (ref) ref.value = saved.ref;
  if (email && saved.email && !email.value) email.value = saved.email;
  if (note) {
    note.textContent =
      lang === 'de'
        ? `Ergänzung zu Fall ${saved.ref}. Wir sind bereits informiert.`
        : `Adding to case ${saved.ref}. We have already been alerted.`;
    note.hidden = false;
  }
}

export function initIntake(): void {
  const forms = document.querySelectorAll<HTMLFormElement>('form[data-intake]');
  if (!forms.length) return;
  const lang = document.documentElement.lang.slice(0, 2);
  const msg = readMessages(lang);
  if (!msg) return;
  const loadedAt = performance.now();
  forms.forEach((form) => {
    if (form.hasAttribute('data-full')) resumeCase(form, lang);
    setup(form, msg, loadedAt);
  });
}
