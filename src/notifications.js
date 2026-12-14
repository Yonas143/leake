const titles = {
  invite: 'You have a Leake team invitation',
  proposed: 'A new introduction is waiting for your answer',
  accepted: 'Both sides accepted the introduction',
  declined: 'The introduction was declined',
  followup: 'Was the booked resource used?',
};
const email = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;
export function notification({ event_type, recipient, contact, audience }) {
  const subject = titles[event_type];
  if (typeof subject !== 'string' || !email.test(recipient)) throw Error('Invalid notification');
  const path = event_type === 'invite' ? '/members' : audience === 'provider' ? '/provider' : '/requests';
  const message = [subject];
  if (event_type === 'accepted' && contact && email.test(contact))
    message.push('Agreed contact email: ' + contact);
  if (event_type === 'followup') message.push('Please record use, cancellation or a no-show in Bookings.');
  if (event_type === 'invite')
    message.push(
      'Sign in with this address within 14 days to accept or decline. You can ignore an unexpected invitation.',
    );
  message.push('https://leake.vercel.app' + path);
  return { to: [recipient], subject, text: message.join('\n\n') };
}

export async function dispatchMail(db, { from, key }, send = fetch) {
  const { data, error } = await db.rpc('leake_claim_mail');
  if (error) throw Error('Mail queue unavailable');
  let sent = 0;
  for (const item of data ?? []) {
    try {
      const res = await send('https://api.resend.com/emails', {
        method: 'POST',
        signal: AbortSignal.timeout(4500),
        headers: {
          Authorization: 'Bearer ' + key,
          'Content-Type': 'application/json',
          'Idempotency-Key': 'leake/' + item.job,
        },
        body: JSON.stringify({ from, ...notification(item) }),
      });
      if (!res.ok) continue;
      const ack = await db.rpc('leake_finish_mail', { job: item.job, token: item.token });
      if (!ack.error) sent++;
    } catch {
      /* Leave this job for the next retry. Never log contact details. */
    }
  }
  return { sent, retry: (data?.length ?? 0) - sent };
}
