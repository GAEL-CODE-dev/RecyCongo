const Product = require('../models/Product');
const AppError = require('../utils/AppError');
const { success, paginated } = require('../utils/apiResponse');

const getProducts = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, category, search, sort, order } = req.query;

    const result = await Product.findAll({
      page: Number(page),
      limit: Number(limit),
      category,
      search,
      sort,
      order
    });

    return paginated(res, result.rows, result.total, Number(page), Number(limit), 'Produits récupérés.');
  } catch (err) {
    next(err);
  }
};

const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new AppError('Produit introuvable.', 404));
    }
    return success(res, { product }, 'Produit récupéré.');
  } catch (err) {
    next(err);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const { name, description, category, price, quantity, image } = req.body;

    const id = await Product.create({
      user_id: req.user.id,
      name,
      description,
      category,
      price,
      quantity: quantity || 1,
      image
    });

    const product = await Product.findById(id);
    return success(res, { product }, 'Produit créé avec succès.', 201);
  } catch (err) {
    next(err);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const existing = await Product.findById(req.params.id);
    if (!existing) {
      return next(new AppError('Produit introuvable.', 404));
    }

    if (existing.user_id !== req.user.id) {
      return next(new AppError('Vous ne pouvez modifier que vos propres produits.', 403));
    }

    const allowedFields = ['name', 'description', 'category', 'price', 'quantity', 'image', 'status'];
    const fields = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        fields[key] = req.body[key];
      }
    }

    if (Object.keys(fields).length === 0) {
      return next(new AppError('Aucun champ à mettre à jour.', 400));
    }

    await Product.update(req.params.id, req.user.id, fields);
    const product = await Product.findById(req.params.id);

    return success(res, { product }, 'Produit mis à jour.');
  } catch (err) {
    next(err);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const existing = await Product.findById(req.params.id);
    if (!existing) {
      return next(new AppError('Produit introuvable.', 404));
    }

    if (existing.user_id !== req.user.id) {
      return next(new AppError('Vous ne pouvez supprimer que vos propres produits.', 403));
    }

    await Product.delete(req.params.id, req.user.id);
    return success(res, null, 'Produit supprimé.');
  } catch (err) {
    next(err);
  }
};

const getMyProducts = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const result = await Product.findByUser(req.user.id, { page: Number(page), limit: Number(limit) });
    return paginated(res, result.rows, result.total, Number(page), Number(limit), 'Mes produits récupérés.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct, getMyProducts };
