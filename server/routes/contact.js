const { Router } = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect, adminOnly } = require('../middleware/auth');
const { submitContact, getContacts } = require('../controllers/contactController');

const router = Router();

router.post('/', [
  body('nom').trim().notEmpty().withMessage('Le nom est requis.'),
  body('email').isEmail().withMessage('Email invalide.').normalizeEmail(),
  body('sujet').optional().trim(),
  body('message').trim().notEmpty().withMessage('Le message est requis.')
], validate, submitContact);

router.get('/', protect, adminOnly, getContacts);

module.exports = router;
