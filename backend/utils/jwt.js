const jwt = require('jsonwebtoken');

const signAccessToken = (payload) =>
  jwt.sign(
    { id: payload.id, email: payload.email, role: payload.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '15m' }
  );

const verifyAccessToken = (token) =>
  jwt.verify(token, process.env.JWT_SECRET);

module.exports = { signAccessToken, verifyAccessToken };