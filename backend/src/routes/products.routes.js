const router = require('express').Router();
const { query, param } = require('express-validator');
const validate = require('../middlewares/validate');
const ctrl = require('../controllers/products.controller');

router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).toInt().withMessage('Página inválida'),
    query('limit').optional().isInt({ min: 1, max: 50 }).toInt().withMessage('Límite inválido (1 a 50)'),
    query('search').optional().trim().isLength({ max: 100 }).withMessage('Búsqueda demasiado larga'),
  ],
  validate,
  ctrl.list
);

router.get(
  '/:id',
  [param('id').isInt({ min: 1 }).toInt().withMessage('ID inválido')],
  validate,
  ctrl.getOne
);

module.exports = router;