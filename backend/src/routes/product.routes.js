const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Routes publiques
router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.get('/seller/:sellerId', productController.getSellerProducts);

// Routes protégées (vendeurs)
router.post('/', protect, authorize('seller', 'admin'), productController.createProduct);
router.put('/:id', protect, authorize('seller', 'admin'), productController.updateProduct);
router.delete('/:id', protect, authorize('seller', 'admin'), productController.deleteProduct);

module.exports = router;