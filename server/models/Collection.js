const pool = require('../config/db');

const Collection = {
  async create(data) {
    const [result] = await pool.execute(
      `INSERT INTO collections (user_id, waste_type, quantity, address, latitude, longitude, pickup_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.user_id, data.waste_type, data.quantity, data.address || null,
       data.latitude || null, data.longitude || null, data.pickup_date || null, data.status || 'pending']
    );
    return result.insertId;
  },

  async findById(id) {
    const [rows] = await pool.execute(
      `SELECT c.*, u.fullname AS user_name, u.email AS user_email
       FROM collections c JOIN users u ON c.user_id = u.id WHERE c.id = ?`,
      [id]
    );
    return rows[0] || null;
  },

  async findByUser(userId, { page = 1, limit = 20, status, sort = 'created_at', order = 'DESC' } = {}) {
    const offset = (page - 1) * limit;
    const allowedSort = ['created_at', 'pickup_date', 'quantity', 'waste_type'];
    const sortCol = allowedSort.includes(sort) ? sort : 'created_at';
    const sortDir = order === 'ASC' ? 'ASC' : 'DESC';

    let where = 'WHERE user_id = ?';
    const params = [userId];

    if (status) {
      where += ' AND status = ?';
      params.push(status);
    }

    const [countRows] = await pool.execute(`SELECT COUNT(*) AS total FROM collections ${where}`, params);
    const total = countRows[0].total;

    const [rows] = await pool.execute(
      `SELECT c.*, u.fullname AS user_name, u.email AS user_email FROM collections c JOIN users u ON c.user_id = u.id ${where} ORDER BY c.${sortCol} ${sortDir} LIMIT ? OFFSET ?`,
      [...params, String(limit), String(offset)]
    );

    return { rows, total };
  },

  async findAll({ page = 1, limit = 20, status, sort = 'created_at', order = 'DESC' } = {}) {
    const offset = (page - 1) * limit;
    const allowedSort = ['created_at', 'pickup_date', 'quantity', 'waste_type'];
    const sortCol = allowedSort.includes(sort) ? sort : 'created_at';
    const sortDir = order === 'ASC' ? 'ASC' : 'DESC';

    let where = '';
    const params = [];

    if (status) {
      where = 'WHERE status = ?';
      params.push(status);
    }

    const [countRows] = await pool.execute(`SELECT COUNT(*) AS total FROM collections ${where}`, params);
    const total = countRows[0].total;

    const [rows] = await pool.execute(
      `SELECT c.*, u.fullname AS user_name, u.email AS user_email
       FROM collections c JOIN users u ON c.user_id = u.id ${where}
       ORDER BY c.${sortCol} ${sortDir} LIMIT ? OFFSET ?`,
      [...params, String(limit), String(offset)]
    );

    return { rows, total };
  },

  async update(id, userId, fields) {
    const keys = Object.keys(fields);
    if (keys.length === 0) return null;
    const setClause = keys.map(k => `${k} = ?`).join(', ');
    const values = keys.map(k => fields[k]);
    const [result] = await pool.execute(
      `UPDATE collections SET ${setClause} WHERE id = ? AND user_id = ?`,
      [...values, id, userId]
    );
    return result.affectedRows;
  },

  async delete(id, userId) {
    const [result] = await pool.execute(
      'DELETE FROM collections WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return result.affectedRows;
  },

  async count() {
    const [rows] = await pool.execute('SELECT COUNT(*) AS total FROM collections');
    return rows[0].total;
  },

  async totalKg() {
    const [rows] = await pool.execute('SELECT COALESCE(SUM(quantity), 0) AS total FROM collections WHERE status = ?', ['collected']);
    return rows[0].total;
  },

  async statsByType() {
    const [rows] = await pool.execute(
      'SELECT waste_type, COUNT(*) AS count, COALESCE(SUM(quantity), 0) AS total_kg FROM collections GROUP BY waste_type'
    );
    return rows;
  }
};

module.exports = Collection;
