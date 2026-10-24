const router = require('express').Router();
const { body, param, query } = require('express-validator');
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');
const role = require('../middlewares/role');
const ctrl = require('../controllers/admin.controller');

router.use(auth, role('admin'));

const idParam = param('id').isInt({ min: 1 }).withMessage('ID inválido');

const camposProducto = [
  body('nombre').trim().isLength({ min: 2, max: 150 }).withMessage('Nombre de 2 a 150 caracteres'),
  body('descripcion').optional({ values: 'falsy' }).trim().isLength({ max: 2000 })
    .withMessage('Descripción demasiado larga'),
  body('precio').isFloat({ min: 0, max: 99999999 }).withMessage('Precio inválido (≥ 0)'),
  body('imagen_url').optional({ values: 'falsy' }).trim().isURL({ protocols: ['http', 'https'] })
    .isLength({ max: 255 }).withMessage('URL de imagen inválida'),
];

// ---------- Productos ----------
router.get(
  '/products',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Página inválida'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Límite inválido (1 a 100)'),
    query('search').optional().trim().isLength({ max: 100 }),
  ],
  validate,
  ctrl.listProducts
);

router.get('/products/:id', [idParam], validate, ctrl.getProduct);

router.post(
  '/products',
  [
    ...camposProducto,
    body('stock').isInt({ min: 0, max: 1000000 }).withMessage('Stock inválido (entero ≥ 0)'),
  ],
  validate,
  ctrl.createProduct
);

router.put(
  '/products/:id',
  [
    idParam,
    ...camposProducto,
    body('activo').optional().isBoolean().withMessage('activo debe ser true o false'),
  ],
  validate,
  ctrl.updateProduct
);

router.delete('/products/:id', [idParam], validate, ctrl.deleteProduct);

// ---------- Inventario ----------
router.get('/inventory', ctrl.inventory);

router.patch(
  '/products/:id/stock',
  [
    idParam,
    body().custom((_, { req }) => {
      const { stock, ajuste } = req.body;
      if ((stock === undefined) === (ajuste === undefined)) {
        throw new Error('Envía solo "stock" (valor exacto) o "ajuste" (suma/resta)');
      }
      return true;
    }),
    body('stock').optional().isInt({ min: 0, max: 1000000 }).withMessage('Stock inválido'),
    body('ajuste').optional().isInt({ min: -1000000, max: 1000000 }).withMessage('Ajuste inválido'),
  ],
  validate,
  ctrl.updateStock
);

// ---------- Pedidos ----------
router.get(
  '/orders',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Página inválida'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Límite inválido (1 a 100)'),
    query('estado').optional().isIn(['pendiente', 'pagado', 'enviado', 'entregado', 'cancelado'])
      .withMessage('Estado inválido'),
  ],
  validate,
  ctrl.listOrders
);

router.get('/orders/:id', [idParam], validate, ctrl.getOrder);

router.patch(
  '/orders/:id/status',
  [
    idParam,
    body('estado').isIn(['pendiente', 'pagado', 'enviado', 'entregado', 'cancelado'])
      .withMessage('Estado inválido'),
  ],
  validate,
  ctrl.updateOrderStatus
);

// ---------- Usuarios ----------
router.get(
  '/users',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Página inválida'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Límite inválido (1 a 100)'),
    query('search').optional().trim().isLength({ max: 100 }),
    query('rol').optional().isIn(['cliente', 'admin']).withMessage('Rol inválido'),
  ],
  validate,
  ctrl.listUsers
);

router.patch(
  '/users/:id/status',
  [idParam, body('activo').isBoolean().withMessage('activo debe ser true o false').toBoolean()],
  validate,
  ctrl.updateUserStatus
);

// ---------- Dashboard ----------
router.get('/stats', ctrl.stats);


module.exports = router;