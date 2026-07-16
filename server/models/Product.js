const pool = require('../config/db');

const Product = {
  async create(data) {
    const [result] = await pool.execute(
      `INSERT INTO products (user_id, name, description, category, price, quantity, image, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.user_id, data.name, data.description || null, data.category,
       data.price, data.quantity || 1, data.image || null, data.status || 'available']
    );
    return result.insertId;
  },

  async findById(id) {
    const [rows] = await pool.execute(
      `SELECT p.*, u.fullname AS user_name, u.email AS user_email
       FROM products p JOIN users u ON p.user_id = u.id WHERE p.id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  async findAll({ page = 1, limit = 20, category, search, sort = 'created_at', order = 'DESC' } = {}) {
    const offset = (page - 1) * limit;
    const allowedSort = ['created_at', 'price', 'name', 'quantity'];
    const sortCol = allowedSort.includes(sort) ? sort : 'created_at';
    const sortDir = order === 'ASC' ? 'ASC' : 'DESC';

    let where = 'WHERE p.status = ?';
    const params = ['available'];

    if (category) {
      where += ' AND p.category = ?';
      params.push(category);
    }

    if (search) {
      where += ' AND (p.name LIKE ? OR p.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    const [countRows] = await pool.execute(
      `SELECT COUNT(*) AS total FROM products p ${where}`, params
    );
    const total = countRows[0].total;

    const [rows] = await pool.execute(
      `SELECT p.*, u.fullname AS user_name FROM products p
       JOIN users u ON p.user_id = u.id ${where}
       ORDER BY p.${sortCol} ${sortDir} LIMIT ? OFFSET ?`,
      [...params, String(limit), String(offset)]
    );

    return { rows, total };
  },

  async findByUser(userId, { page = 1, limit = 20 } = {}) {
    const offset = (page - 1) * limit;
    const [countRows] = await pool.execute(
      'SELECT COUNT(*) AS total FROM products WHERE user_id = ?', [userId]
    );
    const total = countRows[0].total;

    const [rows] = await pool.execute(
      'SELECT * FROM products WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [userId, String(limit), String(offset)]
    );

    return { rows, total };
  },

  async update(id, userId, fields) {
    const keys = Object.keys(fields);
    if (keys.length === 0) return null;
    const setClause = keys.map(k => `${k} = ?`).join(', ');
    const values = keys.map(k => fields[k]);
    const [result] = await pool.execute(
      `UPDATE products SET ${setClause} WHERE id = ? AND user_id = ?`,
      [...values, id, userId]
    );
    return result.affectedRows;
  },

  async delete(id, userId) {
    const [result] = await pool.execute(
      'DELETE FROM products WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return result.affectedRows;
  },

  async count() {
    const [rows] = await pool.execute('SELECT COUNT(*) AS total FROM products');
    return rows[0].total;
  }
};

module.exports = Product;
