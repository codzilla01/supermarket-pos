'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  hashPassword,
  verifyPassword,
  createSession,
  getSessionUser,
  deleteSession,
  parseCookies,
} = require('../auth');

test('password hashes use salted scrypt and verify only the original password', () => {
  const first = hashPassword('correct-horse-battery-staple');
  const second = hashPassword('correct-horse-battery-staple');

  assert.match(first, /^scrypt\$[a-f0-9]{32}\$[a-f0-9]{128}$/);
  assert.notEqual(first, second, 'independent hashes must use independent salts');
  assert.equal(verifyPassword('correct-horse-battery-staple', first), true);
  assert.equal(verifyPassword('wrong-password', first), false);
  assert.equal(verifyPassword('anything', 'plaintext-password'), false);
});

test('session creation stores a random token and a twelve-hour expiry', () => {
  let inserted;
  const db = {
    prepare(sql) {
      assert.match(sql, /INSERT INTO sessions/);
      return { run(token, userId, expiresAt) { inserted = { token, userId, expiresAt }; } };
    },
  };

  const token = createSession(db, 42);
  assert.equal(token, inserted.token);
  assert.match(token, /^[a-f0-9]{64}$/);
  assert.equal(inserted.userId, 42);
  const lifetime = new Date(inserted.expiresAt).getTime() - Date.now();
  assert.ok(lifetime > 11.9 * 60 * 60 * 1000 && lifetime <= 12 * 60 * 60 * 1000);
});

test('expired sessions are deleted and rejected', () => {
  let deletedToken = null;
  const db = {
    prepare(sql) {
      if (/SELECT/.test(sql)) return { get: () => ({ id: 1, active: 1, expires_at: '2000-01-01T00:00:00.000Z' }) };
      if (/DELETE/.test(sql)) return { run: token => { deletedToken = token; } };
      throw new Error('Unexpected SQL');
    },
  };

  assert.equal(getSessionUser(db, 'expired-token'), null);
  assert.equal(deletedToken, 'expired-token');
});

test('inactive users cannot use an otherwise valid session', () => {
  const db = {
    prepare(sql) {
      assert.match(sql, /SELECT/);
      return { get: () => ({ id: 7, active: 0, expires_at: new Date(Date.now() + 60_000).toISOString() }) };
    },
  };

  assert.equal(getSessionUser(db, 'inactive-token'), null);
});

test('session deletion is safe for an absent token and deletes a supplied token', () => {
  const deleted = [];
  const db = { prepare(sql) { assert.match(sql, /DELETE FROM sessions/); return { run: token => deleted.push(token) }; } };

  deleteSession(db, null);
  deleteSession(db, 'session-to-revoke');
  assert.deepEqual(deleted, ['session-to-revoke']);
});

test('cookie parsing handles multiple cookies and encoded values', () => {
  const parsed = parseCookies({ headers: { cookie: 'pos_session=abc123; theme=dark; label=hello%20world' } });
  assert.deepEqual(parsed, { pos_session: 'abc123', theme: 'dark', label: 'hello world' });
  assert.deepEqual(parseCookies({ headers: {} }), {});
});
