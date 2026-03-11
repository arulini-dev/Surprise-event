const express = require('express');
const router  = express.Router();

const {
  getAllUsers, getUser, editUser,
  changeUserPassword, toggleUserStatus, deleteUser,
} = require('../controllers/admincontroller');

const { protect, authorize } = require('../middleware/authMiddleware');
const { validate, adminEditUserSchema, adminChangePasswordSchema } = require('../utils/validators');

// All routes require admin role
router.use(protect, authorize('admin'));

router.get('/users',                 getAllUsers);
router.get('/users/:id',             getUser);
router.put('/users/:id',             validate(adminEditUserSchema),      editUser);
router.patch('/users/:id/password',  validate(adminChangePasswordSchema), changeUserPassword);
router.patch('/users/:id/toggle',    toggleUserStatus);
router.delete('/users/:id',          deleteUser);

module.exports = router;