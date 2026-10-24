const router = require('express').Router();
const { body, param } = require('express-validator');
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');
const ctrl = require('../controllers/orders.controller');

router.use(auth);

const esTarjeta = (value, { req }) => req.body.metodo_pago === 'tarjeta';

// Algoritmo de Luhn (validación estándar de números de tarjeta)
const luhn = (num) => {
  let sum = 0;
  let alt = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let n = Number(num[i]);
    if (alt) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
};

const vencimientoValido = (value) => {
  const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(String(value));
  if (!m) throw new Error('Vencimiento inválido (MM/AA)');
  const fin = new Date(2000 + Number(m[2]), Number(m[1]), 1); // primer día del mes siguiente
  if (fin <= new Date()) throw new Error('La tarjeta está vencida');
  return true;
};

router.post(
  '/',
  [
    body('direccion').trim().isLength({ min: 10, max: 255 })
      .withMessage('La dirección debe tener entre 10 y 255 caracteres'),
    body('metodo_pago').isIn(['tarjeta', 'contra_entrega'])
      .withMessage('Método de pago inválido'),

    // Solo se validan si el pago es con tarjeta
    body('tarjeta.nombre').if(esTarjeta).trim().isLength({ min: 3, max: 100 })
      .withMessage('Nombre en la tarjeta requerido'),
    body('tarjeta.numero').if(esTarjeta).custom((v) => {
      const limpio = String(v || '').replace(/\s|-/g, '');
      if (!/^\d{13,19}$/.test(limpio) || !luhn(limpio)) {
        throw new Error('Número de tarjeta inválido');
      }
      return true;
    }),
    body('tarjeta.vencimiento').if(esTarjeta).custom(vencimientoValido),
    body('tarjeta.cvv').if(esTarjeta).matches(/^\d{3,4}$/)
      .withMessage('CVV inválido'),
  ],
  validate,
  ctrl.create
);

router.get('/mine', ctrl.mine);

router.get(
  '/mine/:id',
  [param('id').isInt({ min: 1 }).withMessage('ID inválido')],
  validate,
  ctrl.mineOne
);

module.exports = router;