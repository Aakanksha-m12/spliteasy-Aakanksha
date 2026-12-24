// Post-deploy smoke test for a running SplitEasy API (local or live).
//
// Usage:
//   npm run smoke                                       # http://localhost:5000
//   npm run smoke -- https://spliteasy-api-ljoy.onrender.com
//
// Optional env overrides:
//   SMOKE_BASE_URL, SMOKE_EMAIL, SMOKE_PASSWORD, SMOKE_GROUP,
//   SMOKE_EXPECTED_PAYMENTS (default 5), SMOKE_TIMEOUT_MS (default 90000)

const rawBase = process.argv[2] || process.env.SMOKE_BASE_URL || 'http://localhost:5000';
const BASE = rawBase.trim().replace(/\/+$/, '');
const EMAIL = process.env.SMOKE_EMAIL || 'demo@spliteasy.app';
const PASSWORD = process.env.SMOKE_PASSWORD || 'spliteasy123';
const GROUP_NAME = process.env.SMOKE_GROUP || 'Goa Trip 2026';
const EXPECTED_PAYMENTS = Number(process.env.SMOKE_EXPECTED_PAYMENTS ?? 5);
const TIMEOUT_MS = Number(process.env.SMOKE_TIMEOUT_MS ?? 90_000);

function step(message) {
  console.log(`  ok  ${message}`);
}

function fail(message) {
  throw new Error(message);
}

async function call(path, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    fail(
      `Could not reach ${BASE}${path}: ${error.message}. ` +
        "If this is Render's free tier it may be waking up - try again in a minute.",
    );
  }

  const data = await response.json().catch(() => null);
  return { status: response.status, data };
}

async function main() {
  console.log(`Smoke test -> ${BASE}`);

  // 1. Health check
  const health = await call('/api/health');
  if (health.status !== 200 || health.data?.ok !== true || health.data?.db !== 'up') {
    fail(`Health check failed: HTTP ${health.status} ${JSON.stringify(health.data)}`);
  }
  step(`health OK (db: ${health.data.db})`);

  // 2. Demo login
  const login = await call('/api/auth/login', {
    method: 'POST',
    body: { email: EMAIL, password: PASSWORD },
  });
  if (login.status !== 200 || typeof login.data?.token !== 'string') {
    fail(`Demo login failed for ${EMAIL}: HTTP ${login.status} ${JSON.stringify(login.data)}`);
  }
  const token = login.data.token;
  step(`logged in as ${EMAIL}`);

  // 3. Find the demo group by name (no hard-coded id)
  const groups = await call('/api/groups', { token });
  if (groups.status !== 200 || !Array.isArray(groups.data)) {
    fail(`GET /api/groups failed: HTTP ${groups.status} ${JSON.stringify(groups.data)}`);
  }
  const group = groups.data.find(
    (item) => String(item.name).toLowerCase() === GROUP_NAME.toLowerCase(),
  );
  if (!group) {
    const names = groups.data.map((item) => item.name).join(', ') || '(none)';
    fail(`Group "${GROUP_NAME}" not found for ${EMAIL}. Available groups: ${names}`);
  }
  step(`found group "${group.name}"`);

  // 4. Settlements: shape, count and the zero-balance invariant
  const result = await call(`/api/groups/${group._id}/settlements`, { token });
  if (result.status !== 200 || !result.data) {
    fail(`GET settlements failed: HTTP ${result.status} ${JSON.stringify(result.data)}`);
  }
  const { totalPaise, memberCount, balances, payments } = result.data;
  if (!Number.isInteger(totalPaise) || totalPaise < 0) fail(`totalPaise looks wrong: ${totalPaise}`);
  if (!Array.isArray(balances) || balances.length !== memberCount) {
    fail('balances do not match memberCount');
  }
  if (!Array.isArray(payments)) fail('payments is not an array');

  const balanceSum = balances.reduce((sum, row) => sum + row.balancePaise, 0);
  if (balanceSum !== 0) fail(`balances should sum to 0, got ${balanceSum}`);
  if (payments.length !== EXPECTED_PAYMENTS) {
    fail(`expected ${EXPECTED_PAYMENTS} payments, got ${payments.length}`);
  }
  if (payments.length > Math.max(0, memberCount - 1)) fail('more payments than members - 1');

  // Applying every payment must bring every member's balance to exactly zero.
  const net = new Map(balances.map((row) => [row.name, row.balancePaise]));
  for (const payment of payments) {
    if (!Number.isInteger(payment.amountPaise) || payment.amountPaise < 1) {
      fail(`invalid payment amount: ${JSON.stringify(payment)}`);
    }
    if (!net.has(payment.from) || !net.has(payment.to)) {
      fail(`payment uses an unknown member: ${JSON.stringify(payment)}`);
    }
    net.set(payment.from, net.get(payment.from) + payment.amountPaise);
    net.set(payment.to, net.get(payment.to) - payment.amountPaise);
  }
  for (const [name, value] of net) {
    if (value !== 0) fail(`${name} is not settled after applying payments (left ${value})`);
  }
  step(
    `settlements OK: total=${totalPaise} paise, members=${memberCount}, ` +
      `payments=${payments.length}, balances sum to 0`,
  );

  // 5. A protected route must reject anonymous calls
  const anon = await call(`/api/groups/${group._id}/settlements`);
  if (anon.status !== 401) fail(`anonymous settlements call should be 401, got ${anon.status}`);
  step('anonymous request rejected with 401');

  console.log(`\nSmoke test passed (${new Date().toISOString()})`);
}

main().catch((error) => {
  console.error(`\nSmoke test FAILED\n  ${error.message}`);
  process.exit(1);
});
