const DUE_SOON_DAYS = 7;

function addDays(date, days) {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  // Years past 9999 format with six digits, which would break string comparison.
  return result.getUTCFullYear() > 9999 ? '9999-12-31' : result.toISOString().slice(0, 10);
}

// Inclusive bounds; null means unbounded.
function dueRange(due, today) {
  if (due === 'soon') return [today, addDays(today, DUE_SOON_DAYS)];
  if (due === 'overdue') return [null, addDays(today, -1)];
  return [null, null];
}

function toTask(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    completed: row.completed === 1,
    priority: row.priority,
    dueDate: row.due_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// Every query is scoped to userId, which always comes from the session.
function createTaskService(db, { now = () => Date.now() } = {}) {
  const iso = () => new Date(now()).toISOString();
  const insert = db.prepare(
    'INSERT INTO tasks (user_id, title, description, priority, due_date, completed, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 0, ?, ?)'
  );
  const getOne = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?');
  // A null parameter disables its condition. Rows without a due date never match a bound.
  const listWhere = `SELECT * FROM tasks WHERE user_id = ? AND (? IS NULL OR priority = ?)
    AND (? IS NULL OR due_date >= ?) AND (? IS NULL OR due_date <= ?)`;
  const listNewest = db.prepare(`${listWhere} ORDER BY created_at DESC, id DESC`);
  const listByPriority = db.prepare(`${listWhere} ORDER BY priority ASC, created_at DESC, id DESC`);
  const update = db.prepare(
    'UPDATE tasks SET title = ?, description = ?, priority = ?, due_date = ?, updated_at = ? WHERE id = ? AND user_id = ?'
  );
  const setStatus = db.prepare(
    'UPDATE tasks SET completed = ?, updated_at = ? WHERE id = ? AND user_id = ?'
  );
  const remove = db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?');

  return {
    list(userId, { priority = null, sort, due, today } = {}) {
      const statement = sort === 'priority' ? listByPriority : listNewest;
      const [from, to] = dueRange(due, today);
      return statement.all(userId, priority, priority, from, from, to, to).map(toTask);
    },
    create(userId, { title, description, priority, dueDate }) {
      const ts = iso();
      const result = insert.run(userId, title, description, priority, dueDate, ts, ts);
      return toTask(getOne.get(Number(result.lastInsertRowid), userId));
    },
    update(userId, id, { title, description, priority, dueDate }) {
      const existing = getOne.get(id, userId);
      if (!existing) return null;
      const nextDescription = description === undefined ? existing.description : description;
      // Not ??, because null clears the due date.
      const nextDueDate = dueDate === undefined ? existing.due_date : dueDate;
      update.run(title, nextDescription, priority ?? existing.priority, nextDueDate, iso(), id, userId);
      return toTask(getOne.get(id, userId));
    },
    setCompleted(userId, id, completed) {
      const result = setStatus.run(completed ? 1 : 0, iso(), id, userId);
      return result.changes === 0 ? null : toTask(getOne.get(id, userId));
    },
    remove: (userId, id) => remove.run(id, userId).changes > 0,
  };
}

module.exports = { createTaskService };
