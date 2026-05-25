const SSLCommerzPayment = require('sslcommerz-lts');
const Order = require('../models/Order');
const { v4: uuidv4 } = require('uuid');

const store_id = process.env.SSL_STORE_ID;
const store_passwd = process.env.SSL_STORE_PASSWORD;
const is_live = process.env.SSL_IS_LIVE === 'true';

// @desc    Initiate SSLCommerz payment
// @route   POST /api/payment/initiate
// @access  Private
const initiatePayment = async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findById(orderId).populate('user', 'name email');
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  if (order.user._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  const transactionId = uuidv4();

  const data = {
    total_amount: order.totalPrice,
    currency: 'BDT',
    tran_id: transactionId,
    success_url: `${process.env.FRONTEND_URL}/api/payment/success?orderId=${orderId}&transactionId=${transactionId}`,
    fail_url: `${process.env.FRONTEND_URL}/payment/fail?orderId=${orderId}`,
    cancel_url: `${process.env.FRONTEND_URL}/payment/cancel?orderId=${orderId}`,
    ipn_url: `${process.env.BACKEND_URL || 'http://localhost:5000'}/api/payment/ipn`,
    shipping_method: 'NO',
    product_name: 'Electronics',
    product_category: 'Electronics',
    product_profile: 'general',
    cus_name: order.shippingAddress.fullName,
    cus_email: order.user.email,
    cus_add1: order.shippingAddress.address,
    cus_city: order.shippingAddress.city,
    cus_country: order.shippingAddress.country || 'Bangladesh',
    cus_phone: order.shippingAddress.phone,
    ship_name: order.shippingAddress.fullName,
    ship_add1: order.shippingAddress.address,
    ship_city: order.shippingAddress.city,
    ship_country: order.shippingAddress.country || 'Bangladesh',
    ship_postcode: order.shippingAddress.postalCode,
  };

  const sslcz = new SSLCommerzPayment(store_id, store_passwd, is_live);
  const apiResponse = await sslcz.init(data);

  if (apiResponse?.GatewayPageURL) {
    // Save transaction id to order
    order.transactionId = transactionId;
    await order.save();

    res.json({
      success: true,
      url: apiResponse.GatewayPageURL,
      transactionId,
    });
  } else {
    res.status(500).json({ success: false, message: 'Payment initiation failed' });
  }
};

// @desc    Payment success callback
// @route   POST /api/payment/success
// @access  Public (SSLCommerz callback)
const paymentSuccess = async (req, res) => {
  const { orderId, transactionId } = req.query;
  const { val_id, status } = req.body;

  if (status !== 'VALID' && status !== 'VALIDATED') {
    return res.redirect(`${process.env.FRONTEND_URL}/payment/fail?orderId=${orderId}`);
  }

  try {
    const sslcz = new SSLCommerzPayment(store_id, store_passwd, is_live);
    const validation = await sslcz.validate({ val_id });

    if (validation?.status === 'VALID' || validation?.status === 'VALIDATED') {
      await Order.findByIdAndUpdate(orderId, {
        paymentStatus: 'paid',
        orderStatus: 'confirmed',
        paidAt: Date.now(),
        paymentResult: {
          id: val_id,
          status: 'paid',
          updateTime: new Date().toISOString(),
          transactionId,
        },
      });

      return res.redirect(`${process.env.FRONTEND_URL}/orders/${orderId}?payment=success`);
    }
  } catch (err) {
    console.error('Payment validation error:', err);
  }

  res.redirect(`${process.env.FRONTEND_URL}/payment/fail?orderId=${orderId}`);
};

// @desc    Payment fail callback
// @route   POST /api/payment/fail
// @access  Public
const paymentFail = async (req, res) => {
  const { orderId } = req.query;
  await Order.findByIdAndUpdate(orderId, { paymentStatus: 'failed' });
  res.redirect(`${process.env.FRONTEND_URL}/payment/fail?orderId=${orderId}`);
};

// @desc    Payment cancel callback
// @route   POST /api/payment/cancel
// @access  Public
const paymentCancel = async (req, res) => {
  const { orderId } = req.query;
  res.redirect(`${process.env.FRONTEND_URL}/orders?cancelled=true`);
};

// @desc    IPN (Instant Payment Notification)
// @route   POST /api/payment/ipn
// @access  Public
const paymentIPN = async (req, res) => {
  const { tran_id, status, val_id } = req.body;

  if (status === 'VALID') {
    const order = await Order.findOne({ transactionId: tran_id });
    if (order && order.paymentStatus !== 'paid') {
      order.paymentStatus = 'paid';
      order.orderStatus = 'confirmed';
      order.paidAt = Date.now();
      await order.save();
    }
  }

  res.status(200).send('IPN received');
};

module.exports = { initiatePayment, paymentSuccess, paymentFail, paymentCancel, paymentIPN };
