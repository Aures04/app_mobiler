const Wallet = require('../models/wallet');
const Transaction = require('../models/transaction');
const walletService = require('../services/walletService');
const logger = require('../utils/logger');

/**
 * @desc    Obtenir le wallet de l'utilisateur connecté
 * @route   GET /api/wallet
 * @access  Private
 */
const getMyWallet = async (req, res) => {
  try {
    const wallet = await Wallet.findOne({ userId: req.user._id });

    if (!wallet) {
      return res.status(404).json({
        success: false,
        message: 'Wallet introuvable.'
      });
    }

    res.status(200).json({
      success: true,
      data: { wallet }
    });

  } catch (error) {
    logger.error('Erreur getMyWallet:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du wallet.',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir l'historique des transactions
 * @route   GET /api/wallet/transactions
 * @access  Private
 */
const getTransactionHistory = async (req, res) => {
  try {
    const { page = 1, limit = 20, type, status } = req.query;

    const query = {
      $or: [
        { fromUserId: req.user._id },
        { toUserId: req.user._id }
      ]
    };

    if (type) query.type = type;
    if (status) query.status = status;

    const transactions = await Transaction.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .populate('fromUserId', 'profile.firstName profile.lastName')
      .populate('toUserId', 'profile.firstName profile.lastName');

    const count = await Transaction.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        transactions,
        totalPages: Math.ceil(count / limit),
        currentPage: parseInt(page),
        total: count
      }
    });

  } catch (error) {
    logger.error('Erreur getTransactionHistory:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des transactions.',
      error: error.message
    });
  }
};

/**
 * @desc    Recharger le wallet via Mobile Money
 * @route   POST /api/wallet/deposit
 * @access  Private
 */
const depositFunds = async (req, res) => {
  try {
    const { amount, provider, phoneNumber } = req.body;

    // Validation
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Montant invalide.'
      });
    }

    if (!['moov_money', 'mtn_money', 'celtis_cash'].includes(provider)) {
      return res.status(400).json({
        success: false,
        message: 'Provider invalide.'
      });
    }

    // Appeler le service wallet
    const result = await walletService.depositFunds(
      req.user._id,
      amount,
      provider,
      phoneNumber
    );

    res.status(200).json({
      success: true,
      message: 'Demande de dépôt initiée.',
      data: result
    });

  } catch (error) {
    logger.error('Erreur depositFunds:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors du dépôt.',
      error: error.message
    });
  }
};

/**
 * @desc    Retirer des fonds du wallet
 * @route   POST /api/wallet/withdraw
 * @access  Private
 */
const withdrawFunds = async (req, res) => {
  try {
    const { amount, provider, phoneNumber } = req.body;

    // Validation
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Montant invalide.'
      });
    }

    // Appeler le service wallet
    const result = await walletService.withdrawFunds(
      req.user._id,
      amount,
      provider,
      phoneNumber
    );

    res.status(200).json({
      success: true,
      message: 'Retrait initié avec succès.',
      data: result
    });

  } catch (error) {
    logger.error('Erreur withdrawFunds:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors du retrait.',
      error: error.message
    });
  }
};

/**
 * @desc    Transférer des fonds à un autre utilisateur
 * @route   POST /api/wallet/transfer
 * @access  Private
 */
const transferFunds = async (req, res) => {
  try {
    const { toUserId, amount, description } = req.body;

    // Validation
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Montant invalide.'
      });
    }

    if (!toUserId) {
      return res.status(400).json({
        success: false,
        message: 'Destinataire requis.'
      });
    }

    // Vérifier que l'utilisateur ne transfère pas à lui-même
    if (toUserId === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Impossible de transférer à soi-même.'
      });
    }

    // Appeler le service wallet
    const result = await walletService.transferFunds(
      req.user._id,
      toUserId,
      amount,
      description
    );

    res.status(200).json({
      success: true,
      message: 'Transfert effectué avec succès.',
      data: result
    });

  } catch (error) {
    logger.error('Erreur transferFunds:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors du transfert.',
      error: error.message
    });
  }
};

module.exports = {
  getMyWallet,
  getTransactionHistory,
  depositFunds,
  withdrawFunds,
  transferFunds
};