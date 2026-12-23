const test = require('node:test');
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const { openDb } = require('../src/db');
const { startServer, tempDbFile, client } = require('./helpers/setup');

async function withUser(fn) {
  const s = await startServer();
  try {
    const c = client(s.base);
    await c.signUp();
    await fn(c, s);
  } finally {
    await s.close();
  }
}

test('AC-1 create task: valid, pending by default, trimmed title', () =>
  withUser(async (c) => {
    const res = await c.request('POST', '/api/tasks', { title: '  Buy milk  ', description: '2 litres' });
    assert.equal(res.status, 201);
    assert.equal(res.body.title, 'Buy milk');
    assert.equal(res.body.description, '2 litres');
    assert.equal(res.body.completed, false);
    assert.ok(res.body.id);
  }));

test('AC-1 validation: empty/over-long title and long description rejected', () =>
  withUser(async (c) => {
    assert.equal((await c.request('POST', '/api/tasks', { title: '   ' })).status, 400);
    assert.equal((await c.request('POST', '/api/tasks', {})).status, 400);
    assert.equal((await c.request('POST', '/api/tasks', { title: 'x'.repeat(101) })).status, 400);
    assert.equal((await c.request('POST', '/api/tasks', { title: 'ok', description: 'x'.repeat(1001) })).status, 400);
    assert.equal((await c.request('POST', '/api/tasks', { title: 'x'.repeat(100) })).status, 201);
    assert.equal((await c.request('POST', '/api/tasks', { title: 'ok' })).body.description, '');
  }));

test('AC-2 list tasks: newest first, includes completed and pending', () =>
  withUser(async (c) => {
    const a = (await c.request('POST', '/api/tasks', { title: 'first' })).body;
    const b = (await c.request('POST', '/api/tasks', { title: 'second' })).body;
    await c.request('PATCH', `/api/tasks/${a.id}/status`, { completed: true });
    const list = (await c.request('GET', '/api/tasks')).body;
    assert.deepEqual(list.map((t) => t.title), ['second', 'first']);
    assert.equal(list.find((t) => t.id === a.id).completed, true);
    assert.equal(list.find((t) => t.id === b.id).completed, false);
  }));

test('AC-2 empty list returns []', () =>
  withUser(async (c) => {
    assert.deepEqual((await c.request('GET', '/api/tasks')).body, []);
  }));

test('AC-3 edit task and DR-1 description semantics', () =>
  withUser(async (c) => {
    const t = (await c.request('POST', '/api/tasks', { title: 'old', description: 'keep me' })).body;
    const edited = await c.request('PUT', `/api/tasks/${t.id}`, { title: 'new', description: 'changed' });
    assert.equal(edited.status, 200);
    assert.equal(edited.body.title, 'new');
    assert.equal(edited.body.description, 'changed');

    const omitted = await c.request('PUT', `/api/tasks/${t.id}`, { title: 'newer' });
    assert.equal(omitted.body.description, 'changed');

    const cleared = await c.request('PUT', `/api/tasks/${t.id}`, { title: 'newer', description: '' });
    assert.equal(cleared.body.description, '');

    assert.equal((await c.request('PUT', `/api/tasks/${t.id}`, { description: 'no title' })).status, 400);
    assert.equal((await c.request('PUT', `/api/tasks/${t.id}`, { title: '' })).status, 400);
  }));

test('AC-3 editing does not change completion status', () =>
  withUser(async (c) => {
    const t = (await c.request('POST', '/api/tasks', { title: 'x' })).body;
    await c.request('PATCH', `/api/tasks/${t.id}/status`, { completed: true });
    const edited = await c.request('PUT', `/api/tasks/${t.id}`, { title: 'y' });
    assert.equal(edited.body.completed, true);
  }));

test('AC-4 delete task permanently', () =>
  withUser(async (c) => {
    const t = (await c.request('POST', '/api/tasks', { title: 'gone' })).body;
    assert.equal((await c.request('DELETE', `/api/tasks/${t.id}`)).status, 204);
    assert.deepEqual((await c.request('GET', '/api/tasks')).body, []);
    assert.equal((await c.request('DELETE', `/api/tasks/${t.id}`)).status, 404);
  }));

test('AC-5 mark completed and back to pending', () =>
  withUser(async (c) => {
    const t = (await c.request('POST', '/api/tasks', { title: 'x' })).body;
    assert.equal((await c.request('PATCH', `/api/tasks/${t.id}/status`, { completed: true })).body.completed, true);
    assert.equal((await c.request('PATCH', `/api/tasks/${t.id}/status`, { completed: false })).body.completed, false);
    assert.equal((await c.request('PATCH', `/api/tasks/${t.id}/status`, { completed: 'yes' })).status, 400);
  }));

test('invalid and unknown ids', () =>
  withUser(async (c) => {
    assert.equal((await c.request('PUT', '/api/tasks/abc', { title: 'x' })).status, 400);
    assert.equal((await c.request('DELETE', '/api/tasks/-1')).status, 400);
    assert.equal((await c.request('PUT', '/api/tasks/9999', { title: 'x' })).status, 404);
    assert.equal((await c.request('PATCH', '/api/tasks/9999/status', { completed: true })).status, 404);
  }));

test('owner isolation: other users cannot see or change tasks (404)', async () => {
  const s = await startServer();
  try {
    const alice = client(s.base);
    const bob = client(s.base);
    await alice.signUp('alice', 'password123');
    await bob.signUp('bobby', 'password123');
    const t = (await alice.request('POST', '/api/tasks', { title: 'private' })).body;

    assert.deepEqual((await bob.request('GET', '/api/tasks')).body, []);
    assert.equal((await bob.request('PUT', `/api/tasks/${t.id}`, { title: 'hacked' })).status, 404);
    assert.equal((await bob.request('PATCH', `/api/tasks/${t.id}/status`, { completed: true })).status, 404);
    assert.equal((await bob.request('DELETE', `/api/tasks/${t.id}`)).status, 404);

    const mine = (await alice.request('GET', '/api/tasks')).body;
    assert.equal(mine[0].title, 'private');
    assert.equal(mine[0].completed, false);
  } finally {
    await s.close();
  }
});

test('user_id in the request body is ignored', () =>
  withUser(async (c) => {
    const res = await c.request('POST', '/api/tasks', { title: 'x', user_id: 999 });
    assert.equal(res.status, 201);
    assert.equal(res.body.user_id, undefined);
  }));

test('AC-6 tasks persist across application restart (file-backed)', async () => {
  const { file, cleanup } = tempDbFile();
  try {
    let s = await startServer({ file });
    let c = client(s.base);
    await c.signUp();
    const t = (await c.request('POST', '/api/tasks', {
      title: 'persist me', description: 'd', priority: 'P1', dueDate: '2026-05-01',
    })).body;
    await c.request('PATCH', `/api/tasks/${t.id}/status`, { completed: true });
    await s.close();

    s = await startServer({ file });
    c = client(s.base);
    const login = await c.request('POST', '/api/auth/login', { username: 'alice', password: 'password123' });
    assert.equal(login.status, 200);
    const list = (await c.request('GET', '/api/tasks')).body;
    assert.equal(list.length, 1);
    assert.equal(list[0].title, 'persist me');
    assert.equal(list[0].completed, true);
    assert.equal(list[0].priority, 'P1');
    assert.equal(list[0].dueDate, '2026-05-01');
    await s.close();
  } finally {
    cleanup();
  }
});

test('tasks are cascade-deleted with their user (DR-3)', async () => {
  const s = await startServer();
  try {
    const c = client(s.base);
    await c.signUp();
    await c.request('POST', '/api/tasks', { title: 'x' });
    s.db.prepare('DELETE FROM users').run();
    assert.equal(s.db.prepare('SELECT COUNT(*) AS n FROM tasks').get().n, 0);
  } finally {
    await s.close();
  }
});

test('script-like text is stored and returned verbatim as data', () =>
  withUser(async (c) => {
    const title = '<img src=x onerror=alert(1)>';
    const res = await c.request('POST', '/api/tasks', { title });
    assert.equal(res.body.title, title);
  }));

test('priority: default, create, update and status change', () =>
  withUser(async (c) => {
    assert.equal((await c.request('POST', '/api/tasks', { title: 'd' })).body.priority, 'P3');
    for (const priority of ['P1', 'P2', 'P3']) {
      const res = await c.request('POST', '/api/tasks', { title: priority, priority });
      assert.equal(res.status, 201);
      assert.equal(res.body.priority, priority);
    }
    const t = (await c.request('POST', '/api/tasks', { title: 'x' })).body;
    const url = `/api/tasks/${t.id}`;
    assert.equal((await c.request('PUT', url, { title: 'x', priority: 'P1' })).body.priority, 'P1');
    assert.equal((await c.request('PUT', url, { title: 'y' })).body.priority, 'P1');
    assert.equal((await c.request('PATCH', `${url}/status`, { completed: true })).body.priority, 'P1');
  }));

test('priority: invalid body values are rejected without changes', () =>
  withUser(async (c) => {
    const t = (await c.request('POST', '/api/tasks', { title: 'x', priority: 'P2' })).body;
    for (const priority of ['P4', 'p1', '', null, 1, ['P1']]) {
      assert.equal((await c.request('POST', '/api/tasks', { title: 'bad', priority })).status, 400);
      assert.equal((await c.request('PUT', `/api/tasks/${t.id}`, { title: 'bad', priority })).status, 400);
    }
    assert.deepEqual((await c.request('GET', '/api/tasks')).body, [t]);
  }));

test('priority: filter, sort with newest-first ties, and both combined', () =>
  withUser(async (c) => {
    for (const [title, priority] of [['c', 'P3'], ['a1', 'P1'], ['b', 'P2'], ['a2', 'P1']]) {
      await c.request('POST', '/api/tasks', { title, priority });
    }
    const titles = async (query) => (await c.request('GET', `/api/tasks${query}`)).body.map((t) => t.title);
    assert.deepEqual(await titles(''), ['a2', 'b', 'a1', 'c']);
    assert.deepEqual(await titles('?sort=priority'), ['a2', 'a1', 'b', 'c']);
    assert.deepEqual(await titles('?priority=P1'), ['a2', 'a1']);
    assert.deepEqual(await titles('?priority=P2'), ['b']);
    assert.deepEqual(await titles('?priority=P3'), ['c']);
    assert.deepEqual(await titles('?priority=P1&sort=priority'), ['a2', 'a1']);
  }));

test('priority: invalid list query values return 400; no match returns []', () =>
  withUser(async (c) => {
    assert.deepEqual((await c.request('GET', '/api/tasks?priority=P1')).body, []);
    const bad = [
      'priority=', 'priority=p1', 'priority=P4', 'priority=P1&priority=P2', 'priority[]=P1', 'priority[a]=P1',
      'sort=', 'sort=title', 'sort=Priority', 'sort=priority&sort=priority',
    ];
    for (const query of bad) {
      assert.equal((await c.request('GET', `/api/tasks?${query}`)).status, 400, query);
    }
  }));

test('priority: filtered and sorted lists stay scoped to the owner', async () => {
  const s = await startServer();
  try {
    const alice = client(s.base);
    const bob = client(s.base);
    await alice.signUp('alice', 'password123');
    await bob.signUp('bobby', 'password123');
    await alice.request('POST', '/api/tasks', { title: 'private', priority: 'P1' });

    assert.deepEqual((await bob.request('GET', '/api/tasks?priority=P1&sort=priority')).body, []);
    assert.deepEqual((await bob.request('GET', '/api/tasks?sort=priority')).body, []);
  } finally {
    await s.close();
  }
});

test('due date: create, keep, change and clear', () =>
  withUser(async (c) => {
    assert.equal((await c.request('POST', '/api/tasks', { title: 'none' })).body.dueDate, null);
    assert.equal((await c.request('POST', '/api/tasks', { title: 'empty', dueDate: '' })).body.dueDate, null);
    const t = (await c.request('POST', '/api/tasks', { title: 'x', dueDate: '2028-02-29' })).body;
    assert.equal(t.dueDate, '2028-02-29');
    const put = async (body) =>
      (await c.request('PUT', `/api/tasks/${t.id}`, { title: 'x', ...body })).body.dueDate;
    assert.equal(await put({}), '2028-02-29');
    assert.equal(await put({ dueDate: '2000-01-01' }), '2000-01-01');
    assert.equal(await put({ dueDate: null }), null);
    assert.equal(await put({ dueDate: '2026-05-01' }), '2026-05-01');
    assert.equal(await put({ dueDate: '' }), null);
  }));

test('due date: invalid values are rejected without changes', () =>
  withUser(async (c) => {
    const t = (await c.request('POST', '/api/tasks', { title: 'x', dueDate: '2026-05-01' })).body;
    const bad = [
      '2026-02-30', '2027-02-29', '2026-13-01', '2026-1-1', '0999-01-01', '10000-01-01',
      '2026-05-01T10:00:00Z', ' 2026-05-01', "2026-05-01' OR 1=1", ['2026-05-01'], {}, 20260501,
    ];
    for (const dueDate of bad) {
      const label = JSON.stringify(dueDate);
      assert.equal((await c.request('POST', '/api/tasks', { title: 'bad', dueDate })).status, 400, label);
      assert.equal((await c.request('PUT', `/api/tasks/${t.id}`, { title: 'bad', dueDate })).status, 400, label);
    }
    assert.deepEqual((await c.request('GET', '/api/tasks')).body, [t]);
  }));

test('due filters: boundaries, completed tasks, and combination with priority and sort', () =>
  withUser(async (c) => {
    const tasks = [
      ['yesterday', '2026-12-27', 'P3'],
      ['today', '2026-12-28', 'P2'],
      ['day7', '2027-01-04', 'P1'],
      ['day8', '2027-01-05', 'P1'],
      ['none', null, 'P1'],
      ['done-late', '2026-01-01', 'P1'],
    ];
    for (const [title, dueDate, priority] of tasks) {
      const { body } = await c.request('POST', '/api/tasks', { title, dueDate, priority });
      if (title === 'done-late') await c.request('PATCH', `/api/tasks/${body.id}/status`, { completed: true });
    }
    const titles = async (query) =>
      (await c.request('GET', `/api/tasks?today=2026-12-28&${query}`)).body.map((t) => t.title);
    assert.deepEqual(await titles('due=overdue'), ['done-late', 'yesterday']);
    assert.deepEqual(await titles('due=soon'), ['day7', 'today']);
    assert.deepEqual(await titles('due=soon&priority=P2'), ['today']);
    assert.deepEqual(await titles('due=overdue&sort=priority'), ['done-late', 'yesterday']);
    assert.equal((await titles('')).length, tasks.length);
  }));

test('due filters: leap day and last supported date', () =>
  withUser(async (c) => {
    for (const dueDate of ['2028-02-29', '2028-03-06', '2028-03-07', '9999-12-31']) {
      await c.request('POST', '/api/tasks', { title: dueDate, dueDate });
    }
    const soon = async (today) =>
      (await c.request('GET', `/api/tasks?due=soon&today=${today}`)).body.map((t) => t.title);
    assert.deepEqual(await soon('2028-02-28'), ['2028-03-06', '2028-02-29']);
    assert.deepEqual(await soon('9999-12-31'), ['9999-12-31']);
  }));

test('due filters: invalid query values return 400', () =>
  withUser(async (c) => {
    const bad = [
      'due=', 'due=later', 'due=soon', 'due=soon&today=', 'due=soon&today=2026-02-30',
      'due=soon&due=overdue&today=2026-05-01', 'due=soon&today=2026-05-01&today=2026-05-02',
    ];
    for (const query of bad) {
      assert.equal((await c.request('GET', `/api/tasks?${query}`)).status, 400, query);
    }
    assert.equal((await c.request('GET', '/api/tasks?today=junk')).status, 200);
  }));

test('due filters: results stay scoped to the owner', async () => {
  const s = await startServer();
  try {
    const alice = client(s.base);
    const bob = client(s.base);
    await alice.signUp('alice', 'password123');
    await bob.signUp('bobby', 'password123');
    await alice.request('POST', '/api/tasks', { title: 'private', dueDate: '2026-05-01' });

    for (const due of ['soon', 'overdue']) {
      const today = due === 'soon' ? '2026-05-01' : '2026-06-01';
      assert.deepEqual((await bob.request('GET', `/api/tasks?due=${due}&today=${today}`)).body, []);
    }
  } finally {
    await s.close();
  }
});

test('due date: database with priority but no due date is migrated and keeps its rows', () => {
  const { file, cleanup } = tempDbFile();
  try {
    const old = new DatabaseSync(file);
    old.exec(`
      CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL, salt TEXT NOT NULL, created_at TEXT NOT NULL);
      CREATE TABLE tasks (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', completed INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
        priority TEXT NOT NULL DEFAULT 'P3' CHECK (priority IN ('P1', 'P2', 'P3')));
      INSERT INTO users VALUES (1, 'alice', 'h', 's', 't');
      INSERT INTO tasks VALUES (1, 1, 'legacy', 'd', 1, 't', 't', 'P1');
    `);
    old.close();

    openDb(file).close();
    const db = openDb(file);
    try {
      const row = db.prepare('SELECT title, completed, priority, due_date FROM tasks').get();
      assert.deepEqual({ ...row }, { title: 'legacy', completed: 1, priority: 'P1', due_date: null });
    } finally {
      db.close();
    }
  } finally {
    cleanup();
  }
});

test('priority: existing database is migrated once and keeps its rows', () => {
  const { file, cleanup } = tempDbFile();
  try {
    const old = new DatabaseSync(file);
    old.exec(`
      CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL, salt TEXT NOT NULL, created_at TEXT NOT NULL);
      CREATE TABLE tasks (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', completed INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
      INSERT INTO users VALUES (1, 'alice', 'h', 's', 't');
      INSERT INTO tasks VALUES (1, 1, 'legacy', 'd', 1, 't', 't');
    `);
    old.close();

    openDb(file).close();
    const db = openDb(file);
    try {
      const row = db.prepare('SELECT title, completed, priority FROM tasks').get();
      assert.deepEqual({ ...row }, { title: 'legacy', completed: 1, priority: 'P3' });
      assert.throws(() => db.exec("UPDATE tasks SET priority = 'P4'"), /CHECK constraint/);
    } finally {
      db.close();
    }
  } finally {
    cleanup();
  }
});
