const { Router } = require('express');
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');
const {
  getProducts, getProduct, createProduct, updateProduct, deleteProduct, getMyProducts
} = require('../controllers/productController');

const router = Router();

router.get('/', getProducts);

router.get('/mes-produits', protect, getMyProducts);

router.get('/:id', getProduct);

router.post('/', protect, [
  body('name').trim().notEmpty().withMessage('Le nom du produit est requis.'),
  body('description').optional().trim(),
  body('category').trim().notEmpty().withMessage('La catégorie est requise.'),
  body('price').isFloat({ min: 0.01 }).withMessage('Le prix doit être supérieur à 0.'),
  body('quantity').optional().isInt({ min: 1 }).withMessage('La quantité doit être au moins 1.'),
  body('image').optional().trim()
], validate, createProduct);

router.put('/:id', protect, [
  body('name').optional().trim().notEmpty().withMessage('Le nom ne peut pas être vide.'),
  body('description').optional().trim(),
  body('category').optional().trim().notEmpty().withMessage('La catégorie ne peut pas être vide.'),
  body('price').optional().isFloat({ min: 0.01 }).withMessage('Le prix doit être supérieur à 0.'),
  body('quantity').optional().isInt({ min: 1 }).withMessage('La quantité doit être au moins 1.'),
  body('image').optional().trim(),
  body('status').optional().isIn(['available', 'sold', 'archived']).withMessage('Statut invalide.')
], validate, updateProduct);

router.delete('/:id', protect, deleteProduct);

module.exports = router;
