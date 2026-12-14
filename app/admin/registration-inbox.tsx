import { get, list } from '@vercel/blob';
import Link from 'next/link';
import { options } from '../../src/registration-report';

type Entry = Record<keyof typeof options | 'month', string> & { days: number; fee: number };
// Mounted only after the admin's verified-user and allowlist checks.
export default async function RegistrationInbox({ cursor }: { cursor?: string }) {
  try {
    const page = await list({ prefix: 'registration-reports/', limit: 25, cursor: cursor?.slice(0, 2000) });
    const items = await Promise.all(
      page.blobs.map(async (b) => {
        const file = await get(b.pathname, { access: 'private', useCache: false });
        if (file?.statusCode !== 200) throw Error('unavailable');
        return { key: b.pathname, data: (await new Response(file.stream).json()) as Entry };
      }),
    );
    return (
      <section className="saved-submissions" id="registration">
        <h2>Registration reports</h2>
        <p>Private, self-reported amounts. Check for duplicates before publishing grouped ranges.</p>
        {items.length === 0 && <p>No reports in this batch.</p>}
        {items.map(({ key, data: d }) => (
          <article key={key} className="submission-item">
            <h3>
              {d.step} · {d.month}
            </h3>
            <p>
              {d.city} · {d.form} · {d.route}
            </p>
            <p>
              ETB {d.fee} · {d.days} calendar days · {d.surprise}
            </p>
          </article>
        ))}
        {cursor && <Link href="/admin#registration">First reports</Link>}
        {page.hasMore && page.cursor && (
          <Link href={'/admin?reports=' + encodeURIComponent(page.cursor) + '#registration'}>
            More reports
          </Link>
        )}
      </section>
    );
  } catch {
    return <p role="alert">Registration reports are temporarily unavailable.</p>;
  }
}
