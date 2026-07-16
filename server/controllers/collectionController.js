const Collection = require('../models/Collection');
const AppError = require('../utils/AppError');
const { success, paginated } = require('../utils/apiResponse');

const getCollections = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, sort, order } = req.query;

    let result;
    if (req.user.role === 'admin') {
      result = await Collection.findAll({ page: Number(page), limit: Number(limit), status, sort, order });
    } else {
      result = await Collection.findByUser(req.user.id, { page: Number(page), limit: Number(limit), status, sort, order });
    }

    return paginated(res, result.rows, result.total, Number(page), Number(limit), 'Collectes récupérées.');
  } catch (err) {
    next(err);
  }
};

const getCollection = async (req, res, next) => {
  try {
    const collection = await Collection.findById(req.params.id);
    if (!collection) {
      return next(new AppError('Collecte introuvable.', 404));
    }

    if (req.user.role !== 'admin' && collection.user_id !== req.user.id) {
      return next(new AppError('Accès non autorisé.', 403));
    }

    return success(res, { collection }, 'Collecte récupérée.');
  } catch (err) {
    next(err);
  }
};

const createCollection = async (req, res, next) => {
  try {
    const { waste_type, quantity, address, latitude, longitude, pickup_date } = req.body;

    const id = await Collection.create({
      user_id: req.user.id,
      waste_type,
      quantity,
      address,
      latitude,
      longitude,
      pickup_date
    });

    const collection = await Collection.findById(id);
    return success(res, { collection }, 'Collecte créée avec succès.', 201);
  } catch (err) {
    next(err);
  }
};

const updateCollection = async (req, res, next) => {
  try {
    const existing = await Collection.findById(req.params.id);
    if (!existing) {
      return next(new AppError('Collecte introuvable.', 404));
    }

    if (existing.user_id !== req.user.id) {
      return next(new AppError('Vous ne pouvez modifier que vos propres collectes.', 403));
    }

    const allowedFields = ['waste_type', 'quantity', 'address', 'latitude', 'longitude', 'pickup_date', 'status'];
    const fields = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) {
        fields[key] = req.body[key];
      }
    }

    if (Object.keys(fields).length === 0) {
      return next(new AppError('Aucun champ à mettre à jour.', 400));
    }

    await Collection.update(req.params.id, req.user.id, fields);
    const collection = await Collection.findById(req.params.id);

    return success(res, { collection }, 'Collecte mise à jour.');
  } catch (err) {
    next(err);
  }
};

const deleteCollection = async (req, res, next) => {
  try {
    const existing = await Collection.findById(req.params.id);
    if (!existing) {
      return next(new AppError('Collecte introuvable.', 404));
    }

    if (existing.user_id !== req.user.id) {
      return next(new AppError('Vous ne pouvez supprimer que vos propres collectes.', 403));
    }

    await Collection.delete(req.params.id, req.user.id);
    return success(res, null, 'Collecte supprimée.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getCollections, getCollection, createCollection, updateCollection, deleteCollection };
