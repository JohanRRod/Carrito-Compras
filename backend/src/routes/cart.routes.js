const router = require('express').Router();
const { body, param } = require('express-validator');
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');
const ctrl = require('../controllers/cart.controller');

router.use(auth); // todo el carrito requiere login

router.get('/', ctrl.get);

router.post(
  '/',
  [
    body('product_id').isInt({ min: 1 }).withMessage('product_id inválido'),
    body('cantidad').optional().isInt({ min: 1, max: 99 }).withMessage('Cantidad de 1 a 99'),
  ],
  validate,
  ctrl.add
);

router.put(
  '/:id',
  [
    param('id').isInt({ min: 1 }).withMessage('ID inválido'),
    body('cantidad').isInt({ min: 1, max: 99 }).withMessage('Cantidad de 1 a 99'),
  ],
  validate,
  ctrl.update
);

router.delete('/', ctrl.clear);

router.delete(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('ID inválido')],
  validate,
  ctrl.remove
);

module.exports = router;