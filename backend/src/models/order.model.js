const pool = require('../config/db');

const httpError = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

// Crea el pedido desde el carrito. Todo o nada (transacción).
const createFromCart = async ({ userId, direccion, metodoPago, ultimos4 }) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Bloquea las filas del carrito y de los productos hasta el COMMIT
    const [items] = await conn.query(
      `SELECT ci.id AS cart_item_id, ci.product_id, ci.cantidad,
              p.nombre, p.precio, p.stock, p.activo
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       WHERE ci.user_id = ?
       ORDER BY p.id
       FOR UPDATE`,
      [userId]
    );

    if (items.length === 0) {
      throw httpError(400, 'Tu carrito está vacío');
    }

    for (const i of items) {
      if (!i.activo) {
        throw httpError(400, `"${i.nombre}" ya no está disponible`);
      }
      if (i.cantidad > i.stock) {
        throw httpError(400, `Stock insuficiente de "${i.nombre}". Disponible: ${i.stock}`);
      }
    }

    // Total calculado en el servidor con los precios actuales
    const total = Number(
      items.reduce((sum, i) => sum + Number(i.precio) * i.cantidad, 0).toFixed(2)
    );

    const estado = metodoPago === 'tarjeta' ? 'pagado' : 'pendiente';

    const [orderResult] = await conn.query(
      `INSERT INTO orders (user_id, total, estado, metodo_pago, tarjeta_ultimos4, direccion)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, total, estado, metodoPago, ultimos4, direccion]
    );
    const orderId = orderResult.insertId;

    await conn.query(
      'INSERT INTO order_items (order_id, product_id, cantidad, precio_unitario) VALUES ?',
      [items.map((i) => [orderId, i.product_id, i.cantidad, i.precio])]
    );

    for (const i of items) {
      await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [
        i.cantidad,
        i.product_id,
      ]);
    }

    await conn.query('DELETE FROM cart_items WHERE user_id = ?', [userId]);

    await conn.commit();
    return orderId;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

const listByUser = async (userId) => {
  const [rows] = await pool.execute(
    `SELECT id, total, estado, metodo_pago, direccion, created_at
     FROM orders WHERE user_id = ?
     ORDER BY created_at DESC, id DESC`,
    [userId]
  );
  return rows;
};

// Solo devuelve el pedido si pertenece al usuario
const findByIdForUser = async (userId, orderId) => {
  const [orders] = await pool.execute(
    `SELECT id, total, estado, metodo_pago, tarjeta_ultimos4, direccion, created_at
     FROM orders WHERE id = ? AND user_id = ?`,
    [orderId, userId]
  );
  if (!orders[0]) return null;

  const [items] = await pool.execute(
    `SELECT oi.product_id, p.nombre, p.imagen_url, oi.cantidad, oi.precio_unitario,
            (oi.cantidad * oi.precio_unitario) AS subtotal
     FROM order_items oi
     JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ?`,
    [orderId]
  );

  return { ...orders[0], items };
};


// ---------- Admin ----------

const TRANSICIONES = {
  pendiente: ['pagado', 'enviado', 'cancelado'], // enviado directo para contra entrega
  pagado: ['enviado', 'cancelado'],
  enviado: ['entregado'],
  entregado: [],
  cancelado: [],
};

const adminList = async ({ estado, page, limit }) => {
  const offset = (page - 1) * limit;
  const params = [];
  let where = 'WHERE 1=1';

  if (estado) {
    where += ' AND o.estado = ?';
    params.push(estado);
  }

  const [rows] = await pool.query(
    `SELECT o.id, o.total, o.estado, o.metodo_pago, o.created_at,
            u.id AS user_id, u.nombre AS cliente, u.email
     FROM orders o
     JOIN users u ON u.id = o.user_id
     ${where}
     ORDER BY o.created_at DESC, o.id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM orders o ${where}`,
    params
  );

  return { rows, total };
};

const adminFindById = async (orderId) => {
  const [orders] = await pool.execute(
    `SELECT o.id, o.total, o.estado, o.metodo_pago, o.tarjeta_ultimos4,
            o.direccion, o.created_at,
            u.id AS user_id, u.nombre AS cliente, u.email
     FROM orders o
     JOIN users u ON u.id = o.user_id
     WHERE o.id = ?`,
    [orderId]
  );
  if (!orders[0]) return null;

  const [items] = await pool.execute(
    `SELECT oi.product_id, p.nombre, oi.cantidad, oi.precio_unitario,
            (oi.cantidad * oi.precio_unitario) AS subtotal
     FROM order_items oi
     JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ?`,
    [orderId]
  );

  return { ...orders[0], items };
};

// Cambia el estado validando la transición. Si se cancela, devuelve el stock.
const changeStatus = async (orderId, nuevoEstado) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.query(
      'SELECT id, estado FROM orders WHERE id = ? FOR UPDATE',
      [orderId]
    );
    if (!rows[0]) throw httpError(404, 'Pedido no encontrado');

    const actual = rows[0].estado;
    if (!TRANSICIONES[actual].includes(nuevoEstado)) {
      throw httpError(400, `No se puede pasar de "${actual}" a "${nuevoEstado}"`);
    }

    if (nuevoEstado === 'cancelado') {
      const [items] = await conn.query(
        'SELECT product_id, cantidad FROM order_items WHERE order_id = ?',
        [orderId]
      );
      for (const i of items) {
        await conn.query('UPDATE products SET stock = stock + ? WHERE id = ?', [
          i.cantidad,
          i.product_id,
        ]);
      }
    }

    await conn.query('UPDATE orders SET estado = ? WHERE id = ?', [nuevoEstado, orderId]);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

const stats = async () => {
  const [[ventas]] = await pool.query(
    `SELECT COALESCE(SUM(total), 0) AS total_ventas
     FROM orders WHERE estado IN ('pagado','enviado','entregado')`
  );
  const [porEstado] = await pool.query(
    'SELECT estado, COUNT(*) AS cantidad FROM orders GROUP BY estado'
  );
  const [[stock]] = await pool.query(
    `SELECT
       SUM(stock = 0) AS agotados,
       SUM(stock > 0 AND stock <= 5) AS stock_bajo
     FROM products WHERE activo = TRUE`
  );
  const [[clientes]] = await pool.query(
    "SELECT COUNT(*) AS total FROM users WHERE rol = 'cliente'"
  );

  return {
    totalVentas: Number(ventas.total_ventas),
    pedidosPorEstado: porEstado,
    agotados: Number(stock.agotados || 0),
    stockBajo: Number(stock.stock_bajo || 0),
    clientes: clientes.total,
  };
};

module.exports = {
  createFromCart, listByUser, findByIdForUser,
  adminList, adminFindById, changeStatus, stats,
};