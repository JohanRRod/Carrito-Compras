const pool = require('../config/db');

const getByUser = async (userId) => {
  const [rows] = await pool.execute(
    `SELECT ci.id, ci.product_id, ci.cantidad,
            p.nombre, p.precio, p.stock, p.imagen_url, p.activo,
            (ci.cantidad * p.precio) AS subtotal
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.user_id = ?
     ORDER BY ci.created_at ASC, ci.id ASC`,
    [userId]
  );
  return rows;
};

const findLine = async (userId, productId) => {
  const [rows] = await pool.execute(
    'SELECT id, cantidad FROM cart_items WHERE user_id = ? AND product_id = ?',
    [userId, productId]
  );
  return rows[0];
};

const findLineById = async (userId, id) => {
  const [rows] = await pool.execute(
    `SELECT ci.id, ci.cantidad, ci.product_id, p.stock, p.activo
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     WHERE ci.id = ? AND ci.user_id = ?`,
    [id, userId]
  );
  return rows[0];
};

const insert = async (userId, productId, cantidad) => {
  await pool.execute(
    'INSERT INTO cart_items (user_id, product_id, cantidad) VALUES (?, ?, ?)',
    [userId, productId, cantidad]
  );
};

const updateQuantity = async (userId, id, cantidad) => {
  const [result] = await pool.execute(
    'UPDATE cart_items SET cantidad = ? WHERE id = ? AND user_id = ?',
    [cantidad, id, userId]
  );
  return result.affectedRows;
};

const removeLine = async (userId, id) => {
  const [result] = await pool.execute(
    'DELETE FROM cart_items WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return result.affectedRows;
};

const clear = async (userId) => {
  await pool.execute('DELETE FROM cart_items WHERE user_id = ?', [userId]);
};

module.exports = {
  getByUser, findLine, findLineById, insert, updateQuantity, removeLine, clear,
};