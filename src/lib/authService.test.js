import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getGithubSession } from './authService.js';
const response = (status, body) => ({ status, ok: status === 200, json: async () => body });
test('undeployed endpoints report deployment rather than network failure', async () => {
  await assert.rejects(getGithubSession('/room-api', async () => response(404, null)), { type: 'not_deployed' });
});
test('disabled GitHub does not request a session endpoint', async () => {
  let calls = 0;
  await assert.rejects(getGithubSession('/room-api', async () => { calls++; return response(200, {github:false}); }), { type: 'not_configured' });
  assert.equal(calls, 1);
});
test('network failure and broken routing have distinct messages', async () => {
  await assert.rejects(getGithubSession('/room-api', async () => { throw new TypeError('fetch failed'); }), { type: 'unavailable' });
  await assert.rejects(getGithubSession('/room-api', async () => response(200, null)), { type: 'configuration' });
});
test('configured sessions include cookies and accept signed-out users', async () => {
  for (const user of [null, {id:'github:42'}]) {
    const data = await getGithubSession('/room-api', async (url, options) => {
      assert.equal(options.credentials, 'include');
      return response(200, url.endsWith('/config') ? {github:true} : {user});
    });
    assert.deepEqual(data.user, user);
  }
});
