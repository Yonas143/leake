import Link from 'next/link';
export default function AccountsUnavailable() {
  return <main className="portal wrap"><a className="wordmark" href="/">leake</a><h1>Accounts are not available yet.</h1><p>This deployment still needs its Supabase account configuration. Admin data stays protected.</p><p>You can submit the public forms without signing in.</p><nav aria-label="Public forms"><Link href="/join/waitlist">Join the waitlist</Link>{' · '}<Link href="/join/team">Join the team</Link>{' · '}<Link href="/join/partner">Become a partner</Link></nav></main>;
}
