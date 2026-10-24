const router = require('express').Router();
const { body } = require('express-validator');
const validate = require('../middlewares/validate');
const auth = require('../middlewares/auth');
const ctrl = require('../controllers/auth.controller');

router.post(
  '/register',
  [
    body('nombre').trim().isLength({ min: 2, max: 100 }).withMessage('Nombre de 2 a 100 caracteres'),
    body('email').trim().isEmail().withMessage('Correo inválido').normalizeEmail(),
    body('password')
      .isLength({ min: 8 }).withMessage('La contraseña debe tener al menos 8 caracteres')
      .matches(/[A-Za-z]/).withMessage('Debe incluir una letra')
      .matches(/\d/).withMessage('Debe incluir un número'),
  ],
  validate,
  ctrl.register
);

router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Correo inválido').normalizeEmail(),
    body('password').notEmpty().withMessage('Contraseña requerida'),
  ],
  validate,
  ctrl.login
);

router.get('/me', auth, ctrl.me);

module.exports = router;