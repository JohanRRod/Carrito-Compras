const Cart = require('../models/cart.model');
const Product = require('../models/product.model');

const MAX_POR_LINEA = 99;

const buildCart = async (userId) => {
  const items = await Cart.getByUser(userId);
  const total = items.reduce((sum, i) => sum + Number(i.subtotal), 0);
  return { items, total: Number(total.toFixed(2)) };
};

exports.get = async (req, res, next) => {
  try {
    res.json(await buildCart(req.user.id));
  } catch (err) {
    next(err);
  }
};

exports.add = async (req, res, next) => {
  try {
    const productId = parseInt(req.body.product_id, 10);
    const cantidad = parseInt(req.body.cantidad, 10) || 1;

    const product = await Product.findById(productId); // solo activos
    if (!product) {
      return res.status(404).json({ message: 'Producto no disponible' });
    }

    const existente = await Cart.findLine(req.user.id, productId);
    const nuevaCantidad = (existente ? existente.cantidad : 0) + cantidad;

    if (nuevaCantidad > product.stock) {
      return res.status(400).json({
        message: `Stock insuficiente. Disponible: ${product.stock}`,
      });
    }
    if (nuevaCantidad > MAX_POR_LINEA) {
      return res.status(400).json({ message: `Máximo ${MAX_POR_LINEA} unidades por producto` });
    }

    if (existente) {
      await Cart.updateQuantity(req.user.id, existente.id, nuevaCantidad);
    } else {
      await Cart.insert(req.user.id, productId, nuevaCantidad);
    }

    res.status(201).json(await buildCart(req.user.id));
  } catch (err) {
    next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const cantidad = parseInt(req.body.cantidad, 10);

    const line = await Cart.findLineById(req.user.id, id);
    if (!line) {
      return res.status(404).json({ message: 'Línea de carrito no encontrada' });
    }
    if (!line.activo) {
      return res.status(400).json({ message: 'El producto ya no está disponible' });
    }
    if (cantidad > line.stock) {
      return res.status(400).json({
        message: `Stock insuficiente. Disponible: ${line.stock}`,
      });
    }

    await Cart.updateQuantity(req.user.id, id, cantidad);
    res.json(await buildCart(req.user.id));
  } catch (err) {
    next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const afectadas = await Cart.removeLine(req.user.id, id);
    if (!afectadas) {
      return res.status(404).json({ message: 'Línea de carrito no encontrada' });
    }
    res.json(await buildCart(req.user.id));
  } catch (err) {
    next(err);
  }
};

exports.clear = async (req, res, next) => {
  try {
    await Cart.clear(req.user.id);
    res.json({ items: [], total: 0 });
  } catch (err) {
    next(err);
  }
};