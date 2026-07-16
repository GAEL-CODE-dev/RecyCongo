const User = require('../models/User');
const Collection = require('../models/Collection');
const Product = require('../models/Product');
const { success } = require('../utils/apiResponse');

const CO2_PER_KG = 0.65;

const getStats = async (req, res, next) => {
  try {
    const [usersCount, collectionsCount, productsCount, totalKg] = await Promise.all([
      User.count(),
      Collection.count(),
      Product.count(),
      Collection.totalKg()
    ]);

    const co2Evite = totalKg * CO2_PER_KG;

    return success(res, {
      total_users: usersCount,
      total_collections: collectionsCount,
      total_products: productsCount,
      total_kg_recycled: Number(totalKg),
      co2_saved: Math.round(co2Evite * 100) / 100,
      jobs_created: Math.floor(Number(totalKg) / 500)
    }, 'Statistiques récupérées.');
  } catch (err) {
    next(err);
  }
};

module.exports = { getStats };
