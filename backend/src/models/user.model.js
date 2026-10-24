const pool = require('../config/db');

const findByEmail = async (email) => {
  const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0];
};

const findById = async (id) => {
  const [rows] = await pool.execute(
    'SELECT id, nombre, email, rol, activo, created_at FROM users WHERE id = ?',
    [id]
  );
  return rows[0];
};

const create = async ({ nombre, email, passwordHash }) => {
  const [result] = await pool.execute(
    'INSERT INTO users (nombre, email, password_hash) VALUES (?, ?, ?)',
    [nombre, email, passwordHash]
  );
  return result.insertId;
};

// ---------- Admin ----------

const adminList = async ({ search, rol, page, limit }) => {
  const offset = (page - 1) * limit;
  const params = [];
  let where = 'WHERE 1=1';

  if (search) {
    where += ' AND (nombre LIKE ? OR email LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }
  if (rol) {
    where += ' AND rol = ?';
    params.push(rol);
  }

  const [rows] = await pool.query(
    `SELECT id, nombre, email, rol, activo, created_at
     FROM users ${where}
     ORDER BY created_at DESC, id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM users ${where}`,
    params
  );

  return { rows, total };
};

const setActive = async (id, activo) => {
  const [result] = await pool.execute('UPDATE users SET activo = ? WHERE id = ?', [activo, id]);
  return result.affectedRows;
};

module.exports = { findByEmail, findById, create, adminList, setActive };