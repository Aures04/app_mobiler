const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Toutes les routes sont protégées
router.use(protect);

// Routes acheteur
router.post('/', orderController.createOrder);
router.get('/my-orders', orderController.getMyOrders);
router.post('/:id/pay', orderController.payOrder);
router.put('/:id/confirm-delivery', orderController.confirmDelivery);

// Routes vendeur
router.get('/seller-orders', authorize('seller', 'admin'), orderController.getSellerOrders);
router.put('/:id/status', authorize('seller', 'admin'), orderController.updateOrderStatus);

// Routes communes
router.get('/:id', orderController.getOrderById);

module.exports = router;