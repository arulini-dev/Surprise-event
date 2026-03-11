const User = require('../models/User');
const { successResponse, errorResponse } = require('../utils/response');

exports.getAllUsers = async (req, res, next) => {
  try {
    const result = await User.findAll({
      search: req.query.search || '',
      role:   req.query.role   || '',
      sort:   req.query.sort   || 'created_at',
      order:  req.query.order  || 'DESC',
      page:   req.query.page   || 1,
      limit:  req.query.limit  || 10,
    });
    return successResponse(res, 'Users retrieved', result);
  } catch (err) { next(err); }
};

exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return errorResponse(res, 'User not found', 404);
    return successResponse(res, 'User retrieved', { user });
  } catch (err) { next(err); }
};

exports.editUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (Number(id) === req.user.id && req.body.role && req.body.role !== 'admin')
      return errorResponse(res, 'You cannot demote yourself', 400);

    if (req.body.email) {
      const existing = await User.findByEmail(req.body.email);
      if (existing && existing.id !== Number(id))
        return errorResponse(res, 'Email already in use by another account', 409);
    }

    const updated = await User.updateById(id, req.body);
    if (!updated) return errorResponse(res, 'User not found', 404);

    const user = await User.findById(id);
    return successResponse(res, 'User updated successfully', { user });
  } catch (err) { next(err); }
};

exports.changeUserPassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return errorResponse(res, 'User not found', 404);
    await User.updatePassword(req.params.id, req.body.password);
    return successResponse(res, 'Password updated successfully');
  } catch (err) { next(err); }
};

exports.toggleUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (Number(id) === req.user.id)
      return errorResponse(res, 'Cannot disable your own account', 400);

    const user = await User.findById(id);
    if (!user) return errorResponse(res, 'User not found', 404);

    await User.updateById(id, { is_active: user.is_active ? 0 : 1 });
    return successResponse(res, `User ${user.is_active ? 'disabled' : 'enabled'} successfully`);
  } catch (err) { next(err); }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (Number(id) === req.user.id)
      return errorResponse(res, 'Cannot delete your own account', 400);

    const deleted = await User.deleteById(id);
    if (!deleted) return errorResponse(res, 'User not found', 404);
    return successResponse(res, 'User deleted successfully');
  } catch (err) { next(err); }
};