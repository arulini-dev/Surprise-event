const { db } = require('../config/db');

const OTPModel = {

  save: async (userId, email, hashedOtp, expiresAt) => {
    // Remove any old OTPs for this user first
    await db.query('DELETE FROM otps WHERE user_id = ?', [userId]);
    await db.query(
      'INSERT INTO otps (user_id, email, otp, expires_at) VALUES (?, ?, ?, ?)',
      [userId, email, hashedOtp, expiresAt]
    );
  },

  findByEmail: async (email) => {
    const [rows] = await db.query(
      'SELECT * FROM otps WHERE email = ? AND used = 0 AND expires_at > NOW() ORDER BY id DESC LIMIT 1',
      [email]
    );
    return rows[0] || null;
  },

  markUsed: async (id) => {
    await db.query('UPDATE otps SET used = 1 WHERE id = ?', [id]);
  },
};

module.exports = OTPModel;