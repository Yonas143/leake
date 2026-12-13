import Link from 'next/link';
import { requireUser } from '../../utils/session';
import SubmitButton from '../submit-button';
import { answerInvite, inviteMember, leaveTeam, moderateWork, saveTeam, uploadWork } from './actions';

export const metadata = { title: 'Teams and portfolios', robots: { index: false } };
export default async function Members({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const { notice } = await searchParams;
  const { supabase, user } = await requireUser('/members');
  const [teams, invites, members, profiles, works, role] = await Promise.all([
    supabase.from('leake_teams').select('id,owner_id,name').order('name'),
    supabase.from('leake_team_invites').select('id,team_id,email,created_at'),
    supabase.from('leake_team_members').select('user_id,team_id'),
    supabase.from('leake_profiles').select('user_id,display_name'),
    supabase
      .from('leake_portfolio')
      .select('id,kind,caption,owner_id,link,approved')
      .order('created_at', { ascending: false }),
    supabase.rpc('leake_is_operator'),
  ]);
  const mine = teams.data?.find((t) => t.owner_id === user.id);
  const name = (id: string) => profiles.data?.find((p) => p.user_id === id)?.display_name ?? 'Member';
  const unavailable = [teams, invites, members, profiles, works, role].some((r) => r.error);
  return (
    <div className="portal wrap">
      <header className="portal-header">
        <a className="wordmark" href="/">
          leake
        </a>
        <nav aria-label="Members">
          <Link href="/account">Account</Link>
          <Link href="/onboarding">Edit profile</Link>
        </nav>
      </header>
      <main>
        <h1 className="portal-title">Teams and portfolios</h1>
        {notice && (
          <p role="status" className="portal-notice">
            {notice.slice(0, 300)}
          </p>
        )}
        {unavailable ? (
          <p role="alert">Membership services are unavailable. Please try again later.</p>
        ) : (
          <>
            <section className="submission-compose">
              <h2>Your team</h2>
              <p>
                Save your profile first. Team names and accepted members are visible to signed-in members.
              </p>
              <form action={saveTeam} className="portal-form">
                {mine && <input type="hidden" name="id" value={mine.id} />}
                <label>
                  Team name
                  <input name="name" defaultValue={mine?.name} required minLength={2} maxLength={100} />
                </label>
                <SubmitButton>{mine ? 'Rename team' : 'Create team'}</SubmitButton>
              </form>
              {mine && (
                <form action={inviteMember} className="portal-form">
                  <input type="hidden" name="id" value={mine.id} />
                  <label>
                    Invite by email
                    <input name="email" type="email" maxLength={254} required />
                  </label>
                  <p>
                    Invitations appear here for the invited account for 14 days. Use the email verified on
                    that account.
                  </p>
                  <SubmitButton>Invite member</SubmitButton>
                </form>
              )}
              <h3>Invitations</h3>
              {!invites.data?.length && <p>No invitations pending.</p>}
              {invites.data?.map((i) => (
                <form className="portal-form" action={answerInvite} key={i.id}>
                  <input type="hidden" name="id" value={i.id} />
                  {mine?.id === i.team_id ? (
                    <>
                      <p>
                        {i.email} · expires{' '}
                        {new Date(Date.parse(i.created_at) + 14 * 86400000).toLocaleDateString('en-GB')}
                      </p>
                      <button className="outline-button" name="decision" value="revoke">
                        Revoke invitation
                      </button>
                    </>
                  ) : (
                    <>
                      <p>Join {teams.data?.find((t) => t.id === i.team_id)?.name}?</p>
                      <button className="button" name="decision" value="accept">
                        Accept
                      </button>
                      <button className="outline-button" name="decision" value="decline">
                        Decline
                      </button>
                    </>
                  )}
                </form>
              ))}
            </section>
            <section className="saved-submissions">
              <h2>Teams</h2>
              {teams.data?.map((t) => {
                const roster = members.data?.filter((m) => m.team_id === t.id) ?? [];
                return (
                  <article key={t.id} className="submission-item">
                    <h3>{t.name}</h3>
                    <p>Owner · {name(t.owner_id)}</p>
                    <ul>
                      {roster.map((m) => (
                        <li key={m.user_id}>{name(m.user_id)}</li>
                      ))}
                    </ul>
                    {roster.some((m) => m.user_id === user.id) && (
                      <form action={leaveTeam}>
                        <input name="id" value={t.id} type="hidden" />
                        <SubmitButton className="outline-button">Leave team</SubmitButton>
                      </form>
                    )}
                  </article>
                );
              })}
            </section>
            <section className="submission-compose">
              <h2>Add work to your profile</h2>
              <p>
                Up to six images. Coordinators review each before other members can see it. Use a PNG, JPEG or
                WebP up to 768 KB and 12 megapixels.
              </p>
              <form className="portal-form" action={uploadWork}>
                <label>
                  Type
                  <select name="kind">
                    <option value="screenshot">Product screenshot</option>
                    <option value="case_study">Case study</option>
                  </select>
                </label>
                <label>
                  Image
                  <input type="file" name="image" required accept="image/png,image/jpeg,image/webp" />
                </label>
                <label>
                  Describe the image and your work
                  <textarea name="caption" required minLength={3} maxLength={300} />
                </label>
                <label>
                  Project link (required for case studies)
                  <input name="link" type="url" placeholder="https://" maxLength={500} />
                </label>
                <label>
                  <input type="checkbox" name="safe" required />I have permission to share this work. It
                  contains no confidential documents, IDs, bank details, account keys or personal contact
                  information.
                </label>
                <SubmitButton>Submit for review</SubmitButton>
              </form>
            </section>
            <section className="saved-submissions">
              <h2>Member portfolios</h2>
              {!works.data?.length && <p>No work to show yet.</p>}
              {works.data?.map((w) => (
                <article className="submission-item" key={w.id}>
                  <h3>
                    {name(w.owner_id)} · {w.kind === 'case_study' ? 'Case study' : 'Product screenshot'}
                  </h3>
                  {!w.approved && <p>Private · awaiting review</p>}
                  <img
                    style={{ maxWidth: '100%', maxHeight: 420 }}
                    loading="lazy"
                    alt={w.caption}
                    src={'/members/image/' + w.id}
                  />
                  <p>{w.caption}</p>
                  {w.link && (
                    <a className="text-link" rel="nofollow noreferrer" href={w.link}>
                      Visit project
                    </a>
                  )}
                  {(role.data || w.owner_id === user.id) && (
                    <form className="portal-form" action={moderateWork}>
                      <input type="hidden" name="id" value={w.id} />
                      {role.data && w.owner_id !== user.id && (
                        <button className="button" name="decision" value={w.approved ? 'hide' : 'approve'}>
                          {w.approved ? 'Hide from members' : 'Approve for members'}
                        </button>
                      )}
                      <button className="outline-button" name="decision" value="remove">
                        Remove image
                      </button>
                    </form>
                  )}
                </article>
              ))}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
