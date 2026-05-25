const express = require('express');
const router = express.Router();
const {
  getDashboardStats, getAllUsers, createStaffAccount,
  updateUserRole, toggleUserStatus, deleteUser
} = require('../controllers/adminController');
const { protect, adminOnly, superAdminOnly, staffOnly } = require('../middleware/authMiddleware');

router.get('/stats', protect, staffOnly, getDashboardStats);
router.get('/users', protect, adminOnly, getAllUsers);
router.post('/users/create-staff', protect, superAdminOnly, createStaffAccount);
router.put('/users/:id/role', protect, superAdminOnly, updateUserRole);
router.put('/users/:id/toggle', protect, adminOnly, toggleUserStatus);
router.delete('/users/:id', protect, superAdminOnly, deleteUser);

module.exports = router;
