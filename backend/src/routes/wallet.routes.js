const express = require('express');
const router = express.Router();
const walletController = require('../controllers/walletController');
const { protect } = require('../middleware/authMiddleware');

// Toutes les routes wallet sont protégées
router.use(protect);

router.get('/', walletController.getMyWallet);
router.get('/transactions', walletController.getTransactionHistory);
router.post('/deposit', walletController.depositFunds);
router.post('/withdraw', walletController.withdrawFunds);
router.post('/transfer', walletController.transferFunds);

module.exports = router;