const Product = require('../models/product.model');
const Order = require('../models/order.model');
const User = require('../models/user.model');

// ---------- Productos ----------

exports.listProducts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const search = req.query.search || '';

    const { rows, total } = await Product.adminFindAll({ search, page, limit });
    res.json({
      products: rows,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

exports.getProduct = async (req, res, next) => {
  try {
    const product = await Product.adminFindById(parseInt(req.params.id, 10));
    if (!product) return res.status(404).json({ message: 'Producto no encontrado' });
    res.json({ product });
  } catch (err) {
    next(err);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const { nombre, descripcion, precio, stock, imagen_url } = req.body;
    const id = await Product.create({ nombre, descripcion, precio, stock, imagen_url });
    res.status(201).json({ product: await Product.adminFindById(id) });
  } catch (err) {
    next(err);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const actual = await Product.adminFindById(id);
    if (!actual) return res.status(404).json({ message: 'Producto no encontrado' });

    const { nombre, descripcion, precio, imagen_url, activo } = req.body;
    await Product.update(id, {
      nombre,
      descripcion,
      precio,
      imagen_url,
      activo: activo === undefined ? actual.activo : activo,
    });
    res.json({ product: await Product.adminFindById(id) });
  } catch (err) {
    next(err);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const afectadas = await Product.deactivate(id);
    if (!afectadas) return res.status(404).json({ message: 'Producto no encontrado' });
    res.json({ message: 'Producto desactivado', product: await Product.adminFindById(id) });
  } catch (err) {
    next(err);
  }
};

// ---------- Inventario ----------

exports.inventory = async (req, res, next) => {
  try {
    const items = await Product.inventory();
    const resumen = {
      agotados: items.filter((i) => i.nivel === 'agotado').length,
      stockBajo: items.filter((i) => i.nivel === 'bajo').length,
    };
    res.json({ resumen, items });
  } catch (err) {
    next(err);
  }
};

exports.updateStock = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { stock, ajuste } = req.body;

    if (!(await Product.adminFindById(id))) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    if (stock !== undefined) {
      await Product.setStock(id, stock);
    } else {
      const afectadas = await Product.addStock(id, ajuste);
      if (!afectadas) {
        return res.status(400).json({ message: 'El ajuste dejaría el stock en negativo' });
      }
    }

    res.json({ product: await Product.adminFindById(id) });
  } catch (err) {
    next(err);
  }
};

// ---------- Pedidos ----------

const ESTADOS = ['pendiente', 'pagado', 'enviado', 'entregado', 'cancelado'];

exports.listOrders = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const estado = ESTADOS.includes(req.query.estado) ? req.query.estado : '';

    const { rows, total } = await Order.adminList({ estado, page, limit });
    res.json({
      orders: rows,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

exports.getOrder = async (req, res, next) => {
  try {
    const order = await Order.adminFindById(parseInt(req.params.id, 10));
    if (!order) return res.status(404).json({ message: 'Pedido no encontrado' });
    res.json({ order });
  } catch (err) {
    next(err);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    await Order.changeStatus(id, req.body.estado);
    res.json({ order: await Order.adminFindById(id) });
  } catch (err) {
    next(err);
  }
};

// ---------- Usuarios ----------

exports.listUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const search = req.query.search || '';
    const rol = ['cliente', 'admin'].includes(req.query.rol) ? req.query.rol : '';

    const { rows, total } = await User.adminList({ search, rol, page, limit });
    res.json({
      users: rows,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    next(err);
  }
};

exports.updateUserStatus = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);

    if (id === req.user.id) {
      return res.status(400).json({ message: 'No puedes desactivar tu propia cuenta' });
    }
    if (!(await User.findById(id))) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    await User.setActive(id, req.body.activo);
    res.json({ user: await User.findById(id) });
  } catch (err) {
    next(err);
  }
};

// ---------- Dashboard ----------

exports.stats = async (req, res, next) => {
  try {
    res.json(await Order.stats());
  } catch (err) {
    next(err);
  }
};