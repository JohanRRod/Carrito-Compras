const bcrypt = require('bcrypt');
const User = require('../models/user.model');
const { signToken } = require('../utils/jwt');

exports.register = async (req, res, next) => {
  try {
    const { nombre, email, password } = req.body;

    if (await User.findByEmail(email)) {
      return res.status(409).json({ message: 'Ese correo ya está registrado' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const id = await User.create({ nombre, email, passwordHash });
    const user = await User.findById(id);

    res.status(201).json({ token: signToken(user), user });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findByEmail(email);

    // Mismo mensaje para correo inexistente y contraseña incorrecta
    const valido = user && user.activo && (await bcrypt.compare(password, user.password_hash));
    if (!valido) {
      return res.status(401).json({ message: 'Credenciales incorrectas' });
    }

    const { password_hash, ...safeUser } = user;
    res.json({ token: signToken(user), user: safeUser });
  } catch (err) {
    next(err);
  }
};

exports.me = async (req, res) => {
  res.json({ user: req.user });
};