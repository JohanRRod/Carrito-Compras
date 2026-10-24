const { verifyToken } = require('../utils/jwt');
const User = require('../models/user.model');

module.exports = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const [type, token] = header.split(' ');

    if (type !== 'Bearer' || !token) {
      return res.status(401).json({ message: 'No autenticado' });
    }

    const payload = verifyToken(token);
    const user = await User.findById(payload.id);

    if (!user || !user.activo) {
      return res.status(401).json({ message: 'Usuario no válido' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido o expirado' });
  }
};