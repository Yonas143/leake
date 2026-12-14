export async function providers(url, key, get = fetch) {
  try {
    const result = await get(url + '/auth/v1/settings', {
      headers: { apikey: key },
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(3500),
    });
    if (!result.ok) return [];
    const data = await result.json();
    return ['google', 'github'].filter((name) => data.external?.[name] === true);
  } catch {
    return [];
  }
}

export async function callbackPath(params, client) {
  const fail = '/account?notice=Sign-in+could+not+be+completed.+Try+again+or+use+email.';
  if (params.get('error') === 'access_denied' || params.get('error_code') === 'access_denied')
    return '/account?notice=Sign-in+cancelled.+You+can+try+again+or+use+email.';
  if (params.has('error') || !params.get('code') || !client) return fail;
  try {
    const { data, error } = await client.auth.exchangeCodeForSession(params.get('code'));
    if (error || !data.user) return fail;
    const profile = await client
      .from('leake_profiles')
      .select('user_id')
      .eq('user_id', data.user.id)
      .maybeSingle();
    if (profile.error) return '/account?notice=Signed+in.+Profile+setup+is+currently+unavailable.';
    return profile.data ? '/account' : '/onboarding';
  } catch {
    return fail;
  }
}
