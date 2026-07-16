const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { success } = require('../utils/apiResponse');

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

const register = async (req, res, next) => {
  try {
    const { fullname, email, phone, password } = req.body;

    const existing = await User.findByEmail(email);
    if (existing) {
      return next(new AppError('Cet email est déjà utilisé.', 409));
    }

    const hashed = await bcrypt.hash(password, 12);
    const userId = await User.create({ fullname, email, phone, password: hashed });

    const token = signToken(userId);
    const user = await User.findById(userId);

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    return success(res, { token, user }, 'Inscription réussie.', 201);
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findByEmail(email);
    if (!user) {
      return next(new AppError('Email ou mot de passe incorrect.', 401));
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return next(new AppError('Email ou mot de passe incorrect.', 401));
    }

    const token = signToken(user.id);

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    const userData = await User.findById(user.id);
    return success(res, { token, user: userData }, 'Connexion réussie.');
  } catch (err) {
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    res.cookie('token', 'none', {
      httpOnly: true,
      expires: new Date(Date.now() + 1000)
    });
    return success(res, null, 'Déconnexion réussie.');
  } catch (err) {
    next(err);
  }
};

const getProfile = async (req, res, next) => {
  try {
    return success(res, { user: req.user }, 'Profil récupéré.');
  } catch (err) {
    next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { fullname, phone } = req.body;
    const fields = {};

    if (fullname) fields.fullname = fullname;
    if (phone !== undefined) fields.phone = phone;

    if (Object.keys(fields).length === 0) {
      return next(new AppError('Aucun champ à mettre à jour.', 400));
    }

    await User.update(req.user.id, fields);
    const user = await User.findById(req.user.id);

    return success(res, { user }, 'Profil mis à jour.');
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, logout, getProfile, updateProfile };
