/**
 * The incident form, entirely in the browser: syntax check, typo hint, live
 * MX lookup, then the report goes straight to the desk's Discord channel and
 * the visitor sees the case number. User input is only ever written to the
 * page with textContent. Without JavaScript the form falls back to mailto.
 */
import { site } from '../config/site';
import { buildAlert, checkMx, isEmail, newRef, REF_PATTERN, suggestDomain, toReport, type MxState } from './report';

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
}

const CASE_KEY = 'rx-case';
/** A person needs longer than this to type an address and press the button. */
const MIN_ELAPSED_MS = 1500;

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
  const mxCache = new Map<string, MxState>();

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

  /** Returns the MX state, or 'invalid' for a malformed address. */
  const check = async (): Promise<MxState | 'invalid'> => {
    const value = email.value.trim();
    if (!value || !isEmail(value)) {
      setStatus(value ? 'bad' : '', value ? msg.invalid : '');
      return 'invalid';
    }
    const domain = value.split('@')[1].toLowerCase();
    const fix = suggestDomain(domain) ?? undefined;
    let state = mxCache.get(domain);
    if (!state) {
      setStatus('', msg.checking);
      state = await checkMx(domain, site.intake.dnsResolver);
      mxCache.set(domain, state);
    }
    if (state === 'ok') setStatus('ok', msg.mxOk, fix);
    else if (state === 'none') setStatus('bad', msg.mxNone, fix);
    else setStatus('', msg.mxUnknown, fix);
    return state;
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
      /* storage disabled: nothing to resume */
    }
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (fail) fail.hidden = true;
    const data = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    const address = email.value.trim().toLowerCase();

    // Bots fill the hidden field or submit instantly: pretend success, send nothing.
    if (data.website || performance.now() - loadedAt < MIN_ELAPSED_MS) {
      if (isEmail(address)) showOk(newRef(), address);
      return;
    }

    const mx = await check();
    if (mx === 'invalid' || mx === 'none') {
      if (!address) setStatus('bad', msg.invalid);
      email.focus();
      return;
    }
    const report = toReport({ ...data, email: address });
    if (!report) return;
    const supplement = REF_PATTERN.test(data.ref ?? '');
    const ref = supplement ? data.ref : newRef();

    busy(true);
    try {
      const res = await fetch(site.intake.discordWebhook, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(buildAlert(report, { ref, mx, supplement, at: new Date() })),
      });
      if (res.status === 429) return showFail(msg.rateLimited);
      if (!res.ok) throw new Error(String(res.status));
      showOk(ref, report.email);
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
  if (!saved?.ref || !REF_PATTERN.test(saved.ref)) return;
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
