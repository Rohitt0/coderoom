import test from 'node:test';
import assert from 'node:assert/strict';
import { requestRoomToken } from './roomAuth.js';

test('posts the room and returns the authorization token', async () => {
  const token = await requestRoomToken('/auth', 'room-a', { fetchImpl: async (url, options) => {
    assert.equal(url, '/auth');
    assert.deepEqual(JSON.parse(options.body), {room:'room-a'});
    assert.equal(options.method, 'POST');
    assert.equal(options.credentials, 'include');
    return {ok:true,json:async()=>({token:'test-token'})};
  }});
  assert.deepEqual(token, {token:'test-token'});
});
test('unreachable server gives an actionable failure', async () => {
  await assert.rejects(requestRoomToken('/auth','room-a',{fetchImpl:async()=>{throw new TypeError('Failed to fetch');}}), /Cannot reach/);
});
test('denied authorization is distinguished from a server failure', async () => {
  await assert.rejects(requestRoomToken('/auth','room-a',{fetchImpl:async()=>({ok:false,status:403})}), /access was denied/);
  await assert.rejects(requestRoomToken('/auth','room-a',{fetchImpl:async()=>({ok:false,status:503})}), /HTTP 503/);
});
test('missing token is rejected', async () => {
  await assert.rejects(requestRoomToken('/auth','room-a',{fetchImpl:async()=>({ok:true,json:async()=>({})})}), /invalid authorization/);
});
test('a stalled request is aborted rather than waiting indefinitely', async () => {
  await assert.rejects(requestRoomToken('/auth','room-a',{timeoutMs:10,fetchImpl:async (_url,{signal})=>new Promise((_resolve,reject)=>signal.addEventListener('abort',()=>reject(new Error('aborted'))))}), /too long/);
});
