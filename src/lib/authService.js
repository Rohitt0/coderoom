function authError(type, message) { return Object.assign(new Error(message), { type }); }

async function readAuth(endpoint, fetchImpl) {
  let response;
  try {
    response = await fetchImpl(endpoint, { credentials: 'include', signal: AbortSignal.timeout(15000) });
  } catch {
    throw authError('unavailable', 'Cannot reach the sign-in service. Please try again.');
  }
  if (response.status === 404) throw authError('not_deployed', 'GitHub sign-in is not available on this server yet. The updated CodeRoom backend must be deployed and configured. You can still join rooms as a guest.');
  if (response.status === 401) return { user: null };
  if (!response.ok) throw authError('unavailable', 'The sign-in service is temporarily unavailable. Please try again.');
  const data = await response.json().catch(() => null);
  if (!data || typeof data !== 'object') throw authError('configuration', 'The sign-in service returned an invalid response. Check the backend deployment and API routing.');
  return data;
}

export async function getGithubConfig(server, fetchImpl = fetch) {
  const config = await readAuth(`${server}/api/auth/config`, fetchImpl);
  if (typeof config.github !== 'boolean') throw authError('configuration', 'The sign-in service configuration is invalid. Check the backend deployment and API routing.');
  if (!config.github) throw authError('not_configured', 'GitHub sign-in is not configured yet. Configure the GitHub credentials and session storage on the CodeRoom backend. You can still join rooms as a guest.');
  return config;
}

export async function getGithubSession(server, fetchImpl = fetch) {
  await getGithubConfig(server, fetchImpl);
  const data = await readAuth(`${server}/api/auth/me`, fetchImpl);
  if (!Object.hasOwn(data, 'user')) throw authError('configuration', 'The sign-in service returned an invalid session response. Check the backend deployment.');
  return data;
}
