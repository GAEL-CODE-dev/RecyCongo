const { Router } = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const {
  getCollections, getCollection, createCollection, updateCollection, deleteCollection
} = require('../controllers/collectionController');

const router = Router();

router.use(protect);

router.get('/', getCollections);

router.get('/:id', getCollection);

router.post('/', [
  body('waste_type').trim().notEmpty().withMessage('Le type de déchet est requis.'),
  body('quantity').isFloat({ min: 0.1 }).withMessage('La quantité doit être supérieure à 0.'),
  body('address').optional().trim(),
  body('latitude').optional().isFloat({ min: -90, max: 90 }).withMessage('Latitude invalide.'),
  body('longitude').optional().isFloat({ min: -180, max: 180 }).withMessage('Longitude invalide.'),
  body('pickup_date').optional().isISO8601().withMessage('Date invalide.')
], validate, createCollection);

router.put('/:id', [
  body('waste_type').optional().trim().notEmpty().withMessage('Le type de déchet ne peut pas être vide.'),
  body('quantity').optional().isFloat({ min: 0.1 }).withMessage('La quantité doit être supérieure à 0.'),
  body('address').optional().trim(),
  body('latitude').optional({ values: 'null' }).isFloat({ min: -90, max: 90 }).withMessage('Latitude invalide.'),
  body('longitude').optional({ values: 'null' }).isFloat({ min: -180, max: 180 }).withMessage('Longitude invalide.'),
  body('pickup_date').optional({ values: 'null' }).isISO8601().withMessage('Date invalide.'),
  body('status').optional().isIn(['pending', 'confirmed', 'collected', 'cancelled']).withMessage('Statut invalide.')
], validate, updateCollection);

router.delete('/:id', deleteCollection);

module.exports = router;
