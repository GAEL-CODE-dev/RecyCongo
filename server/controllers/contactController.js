const Contact = require('../models/Contact');
const { success } = require('../utils/apiResponse');

const submitContact = async (req, res, next) => {
  try {
    const { nom, email, sujet, message } = req.body;

    const id = await Contact.create({ nom, email, sujet, message });

    return success(res, { id }, 'Message envoyé avec succès.', 201);
  } catch (err) {
    next(err);
  }
};

const getContacts = async (req, res, next) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const result = await Contact.findAll({ page: Number(page), limit: Number(limit) });

    return res.status(200).json({
      success: true,
      message: 'Messages récupérés.',
      data: result.rows,
      pagination: {
        total: result.total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(result.total / Number(limit))
      }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { submitContact, getContacts };
