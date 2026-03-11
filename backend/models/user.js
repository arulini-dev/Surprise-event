const { db } = require('../config/db');
const bcrypt  = require('bcryptjs');

const User = {

  create: async ({ name, email, password, role = 'user' }) => {
    const hashed = password ? await bcrypt.hash(password, 12) : null;
    const [result] = await db.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashed, role]
    );
    return result;
  },

  findById: async (id) => {
    const [rows] = await db.query(
      'SELECT id, name, email, role, avatar, is_active, created_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  },

  findByEmail: async (email) => {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  },

  findAll: async ({ search = '', role = '', sort = 'created_at', order = 'DESC', page = 1, limit = 10 }) => {
    const safeSort  = ['id','name','email','role','created_at'].includes(sort) ? sort : 'created_at';
    const safeOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    const offset    = (Number(page) - 1) * Number(limit);
    const params    = [];
    let where       = 'WHERE 1=1';

    if (search) { where += ' AND (name LIKE ? OR email LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    if (role)   { where += ' AND role = ?'; params.push(role); }

    const [[{ total }]] = await db.query(`SELECT COUNT(*) AS total FROM users ${where}`, params);
    const [rows] = await db.query(
      `SELECT id, name, email, role, avatar, is_active, created_at FROM users ${where} ORDER BY ${safeSort} ${safeOrder} LIMIT ? OFFSET ?`,
      [...params, Number(limit), offset]
    );
    return { users: rows, total, page: Number(page), limit: Number(limit), totalPages: Math.ceil(total / limit) };
  },

  updateById: async (id, fields) => {
    const allowed = ['name', 'email', 'role', 'avatar', 'is_active'];
    const sets = [], vals = [];
    for (const key of allowed) {
      if (fields[key] !== undefined) { sets.push(`${key} = ?`); vals.push(fields[key]); }
    }
    if (!sets.length) return false;
    vals.push(id);
    const [result] = await db.query(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`, vals);
    return result.affectedRows > 0;
  },

  updatePassword: async (id, plain) => {
    const hashed = await bcrypt.hash(plain, 12);
    const [result] = await db.query('UPDATE users SET password = ? WHERE id = ?', [hashed, id]);
    return result.affectedRows > 0;
  },

  deleteById: async (id) => {
    const [result] = await db.query('DELETE FROM users WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  comparePassword: (plain, hashed) => bcrypt.compare(plain, hashed),
};

module.exports = User;