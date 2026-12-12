export const kinds = ['waitlist', 'team', 'partner', 'feature', 'issue'] as const;
export const statuses = ['new', 'reviewing', 'accepted', 'closed'] as const;
export type Kind = typeof kinds[number];
export type Status = typeof statuses[number];
export type Submission = { id: string; user_id: string; kind: Kind; title: string; message: string; status: Status; created_at: string; };
export const kindLabels: Record<Kind, string> = { waitlist: 'Join the waitlist', team: 'Join the team', partner: 'Become a partner', feature: 'Request a feature', issue: 'Report an issue' };
