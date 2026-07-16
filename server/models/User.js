const pool = require('../config/db');

const User = {
  async create({ fullname, email, phone, password }) {
    const [result] = await pool.execute(
      'INSERT INTO users (fullname, email, phone, password) VALUES (?, ?, ?, ?)',
      [fullname, email, phone || null, password]
    );
    return result.insertId;
  },

  async findByEmail(email) {
    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  },

  async findById(id) {
    const [rows] = await pool.execute(
      'SELECT id, fullname, email, phone, avatar, role, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  },

  async update(id, fields) {
    const ALLOWED = ['fullname', 'email', 'phone', 'avatar'];
    const keys = Object.keys(fields).filter(k => ALLOWED.includes(k));
    if (keys.length === 0) return;
    const setClause = keys.map(k => `${k} = ?`).join(', ');
    const values = keys.map(k => fields[k]);
    await pool.execute(`UPDATE users SET ${setClause} WHERE id = ?`, [...values, id]);
  },

  async count() {
    const [rows] = await pool.execute('SELECT COUNT(*) AS total FROM users');
    return rows[0].total;
  }
};

module.exports = User;
