const pool = require('../config/db');

const Contact = {
  async create({ nom, email, sujet, message }) {
    const [result] = await pool.execute(
      'INSERT INTO contacts (nom, email, sujet, message) VALUES (?, ?, ?, ?)',
      [nom, email, sujet || null, message]
    );
    return result.insertId;
  },

  async findAll({ page = 1, limit = 50 } = {}) {
    const offset = (page - 1) * limit;
    const [countRows] = await pool.execute('SELECT COUNT(*) AS total FROM contacts');
    const total = countRows[0].total;

    const [rows] = await pool.execute(
      'SELECT * FROM contacts ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [String(limit), String(offset)]
    );
    return { rows, total };
  }
};

module.exports = Contact;
