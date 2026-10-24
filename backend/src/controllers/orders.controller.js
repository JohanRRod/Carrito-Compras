const Order = require('../models/order.model');

exports.create = async (req, res, next) => {
  try {
    const { direccion, metodo_pago, tarjeta } = req.body;

    // Del número de tarjeta solo se conservan los últimos 4 dígitos.
    // El número completo, el vencimiento y el CVV se descartan y nunca se guardan.
    let ultimos4 = null;
    if (metodo_pago === 'tarjeta') {
      ultimos4 = String(tarjeta.numero).replace(/\D/g, '').slice(-4);
    }

    const orderId = await Order.createFromCart({
      userId: req.user.id,
      direccion,
      metodoPago: metodo_pago,
      ultimos4,
    });

    const order = await Order.findByIdForUser(req.user.id, orderId);
    res.status(201).json({ message: 'Compra realizada con éxito', order });
  } catch (err) {
    next(err);
  }
};

exports.mine = async (req, res, next) => {
  try {
    res.json({ orders: await Order.listByUser(req.user.id) });
  } catch (err) {
    next(err);
  }
};

exports.mineOne = async (req, res, next) => {
  try {
    const order = await Order.findByIdForUser(req.user.id, parseInt(req.params.id, 10));
    if (!order) {
      return res.status(404).json({ message: 'Pedido no encontrado' });
    }
    res.json({ order });
  } catch (err) {
    next(err);
  }
};