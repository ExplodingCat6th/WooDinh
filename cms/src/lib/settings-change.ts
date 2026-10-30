// Who can sign in and where enquiries go are the settings worth stealing a session for: change
// the sign-in addresses and the thief stays in after "sign out everywhere"; change the enquiry
// address and every enquiry goes to them. So a change to any of the three is announced by
// email to the addresses as they were *before* the change — a hijacker can't intercept that.
// Pure (no `server-only`), so the wording and comparison are testable without sending anything.
export type SecuritySettings = { signInEmail: string; signInEmailAlt: string | null; enquiriesEmailedTo: string };

const LABELS: Record<keyof SecuritySettings, string> = {
  signInEmail: 'Sign-in email',
  signInEmailAlt: 'Alternative sign-in email',
  enquiriesEmailedTo: 'Enquiries are emailed to',
};

const show = (v: string | null) => (v ? v : '(none)');

export function securityChanges(before: SecuritySettings, after: SecuritySettings) {
  return (Object.keys(LABELS) as (keyof SecuritySettings)[])
    .filter(key => (before[key] ?? '') !== (after[key] ?? ''))
    .map(key => `${LABELS[key]}: ${show(before[key])}  →  ${show(after[key])}`);
}

// The old addresses (deduplicated, blanks dropped), plus whoever made the change.
export function noticeRecipients(before: SecuritySettings, actor: string) {
  const all = [before.signInEmail, before.signInEmailAlt, before.enquiriesEmailedTo, actor];
  return [...new Set(all.map(a => (a ?? '').trim().toLowerCase()).filter(a => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a)))];
}

export function noticeText(changes: string[], actor: string, when: Date) {
  const time = when.toLocaleString('en-AU', { timeZone: 'Australia/Melbourne', dateStyle: 'medium', timeStyle: 'short' });
  return [
    `A change was made in the WooDinh Craftsmen CMS on ${time} (Melbourne time), signed in as ${actor}:`,
    '',
    ...changes.map(c => `  • ${c}`),
    '',
    'If this was you, there is nothing to do.',
    'If it was not, sign in to the CMS, put these back under Settings, and press "Sign out everywhere".',
  ].join('\n');
}
