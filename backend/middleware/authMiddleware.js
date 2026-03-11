const { verifyAccessToken }              = require('../utils/jwt');
const { errorResponse }                  = require('../utils/response');

const protect = (req, res, next) => {
  let token;

  if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  } else if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) return errorResponse(res, 'Not authorized — no token', 401);

  try {
    req.user = verifyAccessToken(token); // { id, email, role }
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError')
      return errorResponse(res, 'Session expired — please log in again', 401);
    return errorResponse(res, 'Invalid token', 401);
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role))
    return errorResponse(res, `Role '${req.user.role}' is not authorized`, 403);
  next();
};

module.exports = { protect, authorize };