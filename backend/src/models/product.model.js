const pool = require('../config/db');

const findAll = async ({ search, page, limit }) => {
  const offset = (page - 1) * limit;
  const params = [];
  let where = 'WHERE activo = TRUE';

  if (search) {
    where += ' AND nombre LIKE ?';
    params.push(`%${search}%`);
  }

  const [rows] = await pool.query(
    `SELECT id, nombre, descripcion, precio, stock, imagen_url
     FROM products ${where}
     ORDER BY created_at DESC, id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM products ${where}`,
    params
  );

  return { rows, total };
};

const findById = async (id) => {
  const [rows] = await pool.execute(
    `SELECT id, nombre, descripcion, precio, stock, imagen_url
     FROM products WHERE id = ? AND activo = TRUE`,
    [id]
  );
  return rows[0];
};

const adminFindAll = async ({ search, page, limit }) => {
  const offset = (page - 1) * limit;
  const params = [];
  let where = 'WHERE 1=1';

  if (search) {
    where += ' AND nombre LIKE ?';
    params.push(`%${search}%`);
  }

  const [rows] = await pool.query(
    `SELECT id, nombre, descripcion, precio, stock, imagen_url, activo, created_at
     FROM products ${where}
     ORDER BY created_at DESC, id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM products ${where}`,
    params
  );

  return { rows, total };
};

const adminFindById = async (id) => {
  const [rows] = await pool.execute(
    `SELECT id, nombre, descripcion, precio, stock, imagen_url, activo, created_at
     FROM products WHERE id = ?`,
    [id]
  );
  return rows[0];
};

const create = async ({ nombre, descripcion, precio, stock, imagen_url }) => {
  const [result] = await pool.execute(
    `INSERT INTO products (nombre, descripcion, precio, stock, imagen_url)
     VALUES (?, ?, ?, ?, ?)`,
    [nombre, descripcion || null, precio, stock, imagen_url || null]
  );
  return result.insertId;
};

const update = async (id, { nombre, descripcion, precio, imagen_url, activo }) => {
  const [result] = await pool.execute(
    `UPDATE products
     SET nombre = ?, descripcion = ?, precio = ?, imagen_url = ?, activo = ?
     WHERE id = ?`,
    [nombre, descripcion || null, precio, imagen_url || null, activo, id]
  );
  return result.affectedRows;
};

const deactivate = async (id) => {
  const [result] = await pool.execute(
    'UPDATE products SET activo = FALSE WHERE id = ?',
    [id]
  );
  return result.affectedRows;
};

const setStock = async (id, stock) => {
  const [result] = await pool.execute(
    'UPDATE products SET stock = ? WHERE id = ?',
    [stock, id]
  );
  return result.affectedRows;
};

const addStock = async (id, cantidad) => {
  const [result] = await pool.execute(
    'UPDATE products SET stock = stock + ? WHERE id = ? AND stock + ? >= 0',
    [cantidad, id, cantidad]
  );
  return result.affectedRows;
};

const inventory = async () => {
  const [rows] = await pool.execute(
    `SELECT id, nombre, stock, activo,
            CASE
              WHEN stock = 0 THEN 'agotado'
              WHEN stock <= 5 THEN 'bajo'
              ELSE 'ok'
            END AS nivel
     FROM products
     ORDER BY stock ASC, nombre ASC`
  );
  return rows;
};

module.exports = {
  findAll, findById,
  adminFindAll, adminFindById, create, update, deactivate, setStock, addStock, inventory,
};



