const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
const getDashboardStats = async (req, res) => {
  const [totalUsers, totalProducts, totalOrders, revenueData] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Product.countDocuments({ isActive: true }),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),
  ]);

  const totalRevenue = revenueData[0]?.total || 0;

  // Recent orders
  const recentOrders = await Order.find()
    .populate('user', 'name email')
    .sort('-createdAt')
    .limit(5);

  // Monthly revenue for chart
  const monthlyRevenue = await Order.aggregate([
    { $match: { paymentStatus: 'paid', createdAt: { $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) } } },
    {
      $group: {
        _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
        revenue: { $sum: '$totalPrice' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  res.json({
    success: true,
    data: {
      stats: { totalUsers, totalProducts, totalOrders, totalRevenue },
      recentOrders,
      monthlyRevenue,
    },
  });
};

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
  const { page = 1, limit = 20, role, search } = req.query;
  const query = {};

  if (role) query.role = role;
  if (search) query.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
  ];

  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .sort('-createdAt')
    .skip((Number(page) - 1) * Number(limit))
    .limit(Number(limit))
    .populate('createdBy', 'name');

  res.json({
    success: true,
    data: users,
    pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
  });
};

// @desc    Create admin or moderator (Super Admin only)
// @route   POST /api/admin/users/create-staff
// @access  Private/Super Admin
const createStaffAccount = async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!['admin', 'moderator'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Invalid role. Only admin or moderator allowed' });
  }

  if (req.user.role !== 'super_admin') {
    return res.status(403).json({ success: false, message: 'Only Super Admin can create staff accounts' });
  }

  const exists = await User.findOne({ email });
  if (exists) {
    return res.status(400).json({ success: false, message: 'Email already registered' });
  }

  const user = await User.create({
    name, email, password, role,
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: `${role} account created successfully`,
    data: { _id: user._id, name: user.name, email: user.email, role: user.role },
  });
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Private/Super Admin
const updateUserRole = async (req, res) => {
  const { role } = req.body;

  if (!['user', 'moderator', 'admin'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Invalid role' });
  }

  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  res.json({ success: true, message: 'Role updated', data: user });
};

// @desc    Toggle user status
// @route   PUT /api/admin/users/:id/toggle
// @access  Private/Admin
const toggleUserStatus = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  if (user.role === 'super_admin') {
    return res.status(403).json({ success: false, message: 'Cannot modify super admin' });
  }

  user.isActive = !user.isActive;
  await user.save();

  res.json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, data: user });
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Super Admin
const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  if (user.role === 'super_admin') {
    return res.status(403).json({ success: false, message: 'Cannot delete super admin' });
  }

  await user.deleteOne();
  res.json({ success: true, message: 'User deleted' });
};

module.exports = { getDashboardStats, getAllUsers, createStaffAccount, updateUserRole, toggleUserStatus, deleteUser };
