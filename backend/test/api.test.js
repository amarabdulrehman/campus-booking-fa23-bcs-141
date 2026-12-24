// Contract tests against a real (in-process) Postgres.
process.env.NODE_ENV = 'test';
delete process.env.DATABASE_URL;

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { configure } = require('../src/configure');

let server;
let base;
const tokens = {};

async function call(method, path, { token, body, headers } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token && { authorization: `Bearer ${token}` }),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, headers: res.headers, body: await res.json() };
}
const book = (token, resourceId, seats) => call('POST', '/api/v1/bookings', { token, body: { resourceId, seats } });
const seatsLeft = async (id) => (await call('GET', `/api/v1/resources/${id}`)).body.seatsAvailable;

before(async () => {
  server = configure(express()).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
  for (const username of ['student1', 'student2', 'staff1']) {
    const res = await call('POST', '/api/v1/auth/login', { body: { username, password: 'pass1234' } });
    tokens[username] = res.body.accessToken;
  }
});
after(() => server.close());

test('login returns accessToken and a user with a role', async () => {
  const ok = await call('POST', '/api/v1/auth/login', { body: { username: 'staff1', password: 'pass1234' } });
  assert.equal(ok.status, 200);
  assert.ok(ok.body.accessToken);
  assert.equal(ok.body.user.role, 'staff');
  assert.equal(ok.body.user.password_hash, undefined);

  assert.equal((await call('POST', '/api/v1/auth/login', { body: { username: 'staff1', password: 'x' } })).status, 401);
  assert.equal((await call('POST', '/api/v1/auth/login', { body: {} })).status, 422);
});

test('resources are public, paginated and searchable', async () => {
  const page = await call('GET', '/api/v1/resources?page=2&limit=6');
  assert.deepEqual(page.body.meta, { page: 2, limit: 6, total: 14, totalPages: 3 });
  assert.equal(page.body.data.length, 6);

  const search = await call('GET', '/api/v1/resources?q=workshop');
  assert.ok(search.body.data.length > 0);
  assert.equal((await call('GET', '/api/v1/resources?q=%25')).body.meta.total, 0, '% is not a wildcard');
  assert.equal((await call('GET', '/api/v1/resources/nope')).status, 404);
});

test('a student books seats and sees the booking in /mine', async () => {
  const before = await seatsLeft('evt_205');
  const created = await book(tokens.student1, 'evt_205', 2);
  assert.equal(created.status, 201);
  assert.equal(created.body.status, 'pending');
  assert.equal(created.body.resourceTitle, 'Tech Talk: Real-Time Web');
  assert.equal(await seatsLeft('evt_205'), before - 2);

  const mine = await call('GET', '/api/v1/bookings/mine', { token: tokens.student1 });
  assert.ok(mine.body.data.some((b) => b.id === created.body.id));
  const other = await call('GET', '/api/v1/bookings/mine', { token: tokens.student2 });
  assert.ok(!other.body.data.some((b) => b.id === created.body.id));
});

test('409 when there are not enough seats, 422 when the body is invalid', async () => {
  const full = await book(tokens.student1, 'evt_204', 1);
  assert.equal(full.status, 409);
  assert.equal(full.body.error.code, 'NO_SEATS_LEFT');
  assert.match(full.body.error.message, /No seats left/);

  for (const [id, seats] of [['', 1], ['evt_205', 0], ['evt_205', 6], ['evt_205', 1.5], ['evt_205', '2'], ['nope', 1]]) {
    assert.equal((await book(tokens.student1, id, seats)).status, 422, `${id} x ${seats}`);
  }
});

test('simultaneous bookings never oversell the last seats', async () => {
  assert.equal(await seatsLeft('evt_207'), 2);
  const results = await Promise.all(Array.from({ length: 8 }, () => book(tokens.student2, 'evt_207', 1)));
  assert.equal(results.filter((r) => r.status === 201).length, 2);
  assert.equal(results.filter((r) => r.status === 409).length, 6);
  assert.equal(await seatsLeft('evt_207'), 0);
});

test('roles are enforced', async () => {
  assert.equal((await book(undefined, 'evt_205', 1)).status, 401);
  assert.equal((await book('not-a-token', 'evt_205', 1)).status, 401);
  assert.equal((await book(tokens.staff1, 'evt_205', 1)).status, 403);
  assert.equal((await call('GET', '/api/v1/bookings/mine', { token: tokens.staff1 })).status, 403);
  assert.equal((await call('GET', '/api/v1/bookings', { token: tokens.student1 })).status, 403);
  const patch = { token: tokens.student1, body: { status: 'confirmed' } };
  assert.equal((await call('PATCH', '/api/v1/bookings/any/status', patch)).status, 403);
});

test('status only moves forward, and cancelling returns the seats once', async () => {
  const { body } = await book(tokens.student1, 'evt_210', 3);
  const left = await seatsLeft('evt_210');
  const set = (status, id = body.id) =>
    call('PATCH', `/api/v1/bookings/${id}/status`, { token: tokens.staff1, body: { status } });

  assert.equal((await set('completed')).status, 409, 'cannot skip confirmed');
  assert.equal((await set('confirmed')).body.status, 'confirmed');
  assert.equal((await set('pending')).status, 409, 'cannot go back');
  assert.equal((await set('banana')).status, 422);
  assert.equal((await set('confirmed', 'missing')).status, 404);

  const cancels = await Promise.all([set('cancelled'), set('cancelled')]);
  assert.deepEqual(cancels.map((r) => r.status).sort(), [200, 409]);
  assert.equal(await seatsLeft('evt_210'), left + 3);
});

test('the correlation id is echoed when safe and replaced when not', async () => {
  const good = await call('GET', '/health', { headers: { 'x-correlation-id': 'exam-FA23-BCS-141' } });
  assert.equal(good.headers.get('x-correlation-id'), 'exam-FA23-BCS-141');
  const bad = await call('GET', '/health', { headers: { 'x-correlation-id': 'has spaces {}' } });
  assert.match(bad.headers.get('x-correlation-id'), /^req-/);
});
