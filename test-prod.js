const url = 'https://break-tracker-gml.netlify.app/api';
const member = 'Oumaima';
const pin = '1111';

async function measure(name, promise) {
  const start = Date.now();
  try {
    const res = await promise;
    const data = await res.json();
    const time = Date.now() - start;
    if (!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
    console.log(`[PASS] ${name} - ${time}ms`);
    return data;
  } catch (err) {
    const time = Date.now() - start;
    console.error(`[FAIL] ${name} - ${time}ms - Error: ${err.message}`);
    throw err;
  }
}

async function runTests() {
  console.log('--- STARTING PRODUCTION INTEGRATION TEST ---');
  
  // 1. Login
  const loginData = await measure('Login', fetch(url + '/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ member, pin })
  }));
  const token = loginData.token;
  const headers = { 'Authorization': `Bearer ${member}:${token}`, 'Content-Type': 'application/json' };

  // 2. Initial state
  const initialMe = await measure('Get /me (Initial)', fetch(url + '/me', { headers }));
  if (initialMe.onBreak) {
    console.log('User is already on a break. Ending it first...');
    await measure('End Break (Cleanup)', fetch(url + '/break/end', { method: 'POST', headers }));
  }

  // 3. Start a break
  const startBreakData = await measure('Start Break (Type: Coffee)', fetch(url + '/break/start', {
    method: 'POST',
    headers,
    body: JSON.stringify({ breakType: 'Coffee' })
  }));

  // 4. Verify Active Breaks
  const activeData = await measure('Get /breaks/active', fetch(url + '/breaks/active', { headers }));
  const isActive = activeData.active.some(b => b.member === member);
  if (!isActive) throw new Error('Break started but not found in active list!');
  console.log('[PASS] Break verified in active list.');

  // 5. Check /me state
  const midMe = await measure('Get /me (During Break)', fetch(url + '/me', { headers }));
  if (!midMe.onBreak) throw new Error('/me reports not on break, but should be.');
  console.log('[PASS] /me state correctly reflects active break.');

  // 6. End the break
  const endBreakData = await measure('End Break', fetch(url + '/break/end', { method: 'POST', headers }));
  console.log(`[INFO] Break duration logged as: ${endBreakData.duration} minutes`);

  // 7. Verify History
  const historyData = await measure('Get /me/history', fetch(url + '/me/history?period=today', { headers }));
  const historyFound = historyData.breaks.length > 0 && historyData.breaks[0].breakType === 'Coffee';
  if (!historyFound) throw new Error('Break not found in history after ending.');
  console.log('[PASS] Break verified in personal history log.');

  console.log('--- ALL TESTS PASSED SUCCESSFULLY ---');
}

runTests().catch(e => {
  console.error('TEST SUITE ABORTED DUE TO ERROR');
  process.exit(1);
});
