const { Router } = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const {
  register, login, logout, getProfile, updateProfile
} = require('../controllers/authController');

const router = Router();

router.post('/register', [
  body('fullname').trim().notEmpty().withMessage('Le nom est requis.'),
  body('email').isEmail().withMessage('Email invalide.').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Mot de passe : 6 caractères minimum.')
], validate, register);

router.post('/login', [
  body('email').isEmail().withMessage('Email invalide.').normalizeEmail(),
  body('password').notEmpty().withMessage('Mot de passe requis.')
], validate, login);

router.post('/logout', logout);

router.get('/profile', protect, getProfile);

router.put('/profile', protect, [
  body('fullname').optional().trim().notEmpty().withMessage('Le nom ne peut pas être vide.'),
  body('phone').optional().trim()
], validate, updateProfile);

module.exports = router;
