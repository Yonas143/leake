export const joinKinds = ['waitlist', 'team', 'partner'] as const;
export type JoinKind = typeof joinKinds[number];
export type JoinData = { kind: JoinKind; name: string; email: string; role: string; organization: string; portfolio: string; availability: string; message: string; consent: true };
export type IntakeRecord = JoinData & { id: string; status: 'new' | 'reviewing' | 'accepted' | 'closed'; created_at: string; version: 1 };
export const roleOptions: Record<JoinKind, string[]> = {
  waitlist: ['Startup founder', 'Investor', 'In-kind contributor', 'Ecosystem partner', 'Exploring'],
  team: ['Design', 'Development', 'Product and research', 'Testing', 'Documentation', 'Community', 'Other'],
  partner: ['Workspace or equipment', 'Expertise or services', 'Capital connections', 'Ecosystem support', 'Other'],
};
// What each waitlist role means, so hubs and sponsors can see which one is theirs. The stored value is the role itself.
export const waitlistHints: Record<string, string> = {
  'Startup founder': 'I need a desk, lab time or expert hours',
  'In-kind contributor': 'I can offer space, equipment or time',
  'Ecosystem partner': 'I run a hub or sponsor founders',
  Investor: 'I want to follow what founders are building',
  Exploring: 'I’m looking around for now',
};
export function validateIntake(raw: unknown): { ok: true; data: JoinData } | { ok: false; error: string; fields: Record<string, string> } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: 'Please complete the form.', fields: {} };
  const input = raw as Record<string, unknown>;
  const text = (key: string) => typeof input[key] === 'string' ? input[key].trim() : '';
  const fields: Record<string, string> = {};
  const kind = text('kind') as JoinKind;
  if (!joinKinds.includes(kind)) fields.kind = 'Choose a valid form.';
  const name = text('name');
  const email = text('email').toLowerCase();
  const role = text('role');
  const organization = text('organization');
  const portfolio = text('portfolio');
  const availability = text('availability');
  const message = text('message');
  if (name.length < 2 || name.length > 100) fields.name = 'Enter your name, using 2–100 characters.';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fields.email = 'Enter an email address like name@example.com.';
  if (joinKinds.includes(kind) && !roleOptions[kind].includes(role)) fields.role = 'Choose one option.';
  if (organization.length > 120) fields.organization = 'Use no more than 120 characters.';
  if (availability.length > 120) fields.availability = 'Use no more than 120 characters.';
  if (message.length > 2000 || (kind === 'team' && message.length < 10)) fields.message = kind === 'team' ? 'Tell us a little about your contribution (10–2,000 characters).' : 'Use no more than 2,000 characters.';
  if (portfolio) {
    try { const url = new URL(portfolio); if (portfolio.length > 500 || !['https:', 'http:'].includes(url.protocol) || url.username || url.password) fields.portfolio = 'Use a public http or https link without embedded credentials.'; }
    catch { fields.portfolio = 'Enter a valid public link.'; }
  }
  if (input.consent !== true && input.consent !== 'on') fields.consent = 'Please allow us to store these details and contact you about this request.';
  if (text('website')) fields.form = 'The form could not be submitted. Please try again.';
  if (Object.keys(fields).length) return { ok: false, error: fields.form ?? 'Please check the highlighted fields.', fields };
  return { ok: true, data: { kind, name, email, role, organization, portfolio, availability, message, consent: true } };
}
