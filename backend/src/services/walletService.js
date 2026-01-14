const Wallet = require('../models/wallet');
const Transaction = require('../models/transaction');
const User = require('../models/user');
const paymentService = require('./paymentService');
const logger = require('../utils/logger');
const mongoose = require('mongoose');

/**
 * Déposer des fonds via Mobile Money
 */
const depositFunds = async (userId, amount, provider, phoneNumber) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const wallet = await Wallet.findOne({ userId }).session(session);

    if (!wallet) {
      throw new Error('Wallet introuvable.');
    }

    if (!wallet.canReceive(amount)) {
      throw new Error('Limite de wallet atteinte ou wallet bloqué.');
    }

    // Initier le paiement Mobile Money
    const paymentResult = await paymentService.initiateDeposit(
      provider,
      phoneNumber,
      amount,
      userId
    );

    // Créer la transaction en attente
    const transaction = await Transaction.create([{
      type: 'deposit',
      toWalletId: wallet._id,
      toUserId: userId,
      amount,
      fee: 0,
      totalAmount: amount,
      status: 'pending',
      externalPayment: {
        provider,
        transactionId: paymentResult.transactionId,
        phoneNumber,
        status: 'pending'
      },
      description: `Dépôt via ${provider}`
    }], { session });

    await session.commitTransaction();
    session.endSession();

    logger.info(`Dépôt initié: ${amount} FCFA pour user ${userId}`);

    return {
      transaction: transaction[0],
      paymentUrl: paymentResult.paymentUrl,
      message: 'Paiement initié. Suivez les instructions sur votre téléphone.'
    };

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    logger.error('Erreur depositFunds:', error);
    throw error;
  }
};

/**
 * Webhook callback pour confirmer un dépôt
 */
const confirmDeposit = async (transactionId, webhookData) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const transaction = await Transaction.findOne({
      'externalPayment.transactionId': transactionId
    }).session(session);

    if (!transaction) {
      throw new Error('Transaction introuvable.');
    }

    if (transaction.status === 'completed') {
      logger.warn(`Transaction ${transactionId} déjà complétée.`);
      await session.commitTransaction();
      session.endSession();
      return;
    }

    // Mettre à jour le wallet
    const wallet = await Wallet.findById(transaction.toWalletId).session(session);
    wallet.balance.available += transaction.amount;
    wallet.stats.totalDeposits += transaction.amount;
    wallet.stats.totalTransactions += 1;
    await wallet.save();

    // Mettre à jour la transaction
    transaction.status = 'completed';
    transaction.externalPayment.status = 'success';
    transaction.externalPayment.webhookData = webhookData;
    transaction.processedAt = new Date();
    await transaction.save();

    await session.commitTransaction();
    session.endSession();

    logger.info(`Dépôt confirmé: ${transaction.amount} FCFA pour user ${transaction.toUserId}`);

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    logger.error('Erreur confirmDeposit:', error);
    throw error;
  }
};

/**
 * Retirer des fonds
 */
const withdrawFunds = async (userId, amount, provider, phoneNumber) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const wallet = await Wallet.findOne({ userId }).session(session);

    if (!wallet) {
      throw new Error('Wallet introuvable.');
    }

    if (!wallet.canSpend(amount)) {
      throw new Error('Solde insuffisant ou wallet bloqué.');
    }

    // Débiter le wallet
    wallet.balance.available -= amount;
    wallet.stats.totalWithdrawals += amount;
    wallet.stats.totalTransactions += 1;
    await wallet.save();

    // Initier le retrait Mobile Money
    const paymentResult = await paymentService.initiateWithdrawal(
      provider,
      phoneNumber,
      amount,
      userId
    );

    // Créer la transaction
    const transaction = await Transaction.create([{
      type: 'withdrawal',
      fromWalletId: wallet._id,
      fromUserId: userId,
      amount,
      fee: 0,
      totalAmount: amount,
      status: 'pending',
      externalPayment: {
        provider,
        transactionId: paymentResult.transactionId,
        phoneNumber,
        status: 'pending'
      },
      description: `Retrait vers ${provider}`
    }], { session });

    await session.commitTransaction();
    session.endSession();

    logger.info(`Retrait initié: ${amount} FCFA pour user ${userId}`);

    return {
      transaction: transaction[0],
      message: 'Retrait en cours de traitement.'
    };

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    logger.error('Erreur withdrawFunds:', error);
    throw error;
  }
};

/**
 * Transférer des fonds entre utilisateurs
 */
const transferFunds = async (fromUserId, toUserId, amount, description) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const fromWallet = await Wallet.findOne({ userId: fromUserId }).session(session);
    const toWallet = await Wallet.findOne({ userId: toUserId }).session(session);
    const toUser = await User.findById(toUserId).session(session);

    if (!fromWallet || !toWallet) {
      throw new Error('Wallet introuvable.');
    }

    if (!toUser) {
      throw new Error('Destinataire introuvable.');
    }

    if (!fromWallet.canSpend(amount)) {
      throw new Error('Solde insuffisant ou wallet bloqué.');
    }

    if (!toWallet.canReceive(amount)) {
      throw new Error('Le wallet du destinataire ne peut pas recevoir ces fonds.');
    }

    // Transférer
    fromWallet.balance.available -= amount;
    toWallet.balance.available += amount;

    fromWallet.stats.totalTransactions += 1;
    toWallet.stats.totalTransactions += 1;

    await fromWallet.save();
    await toWallet.save();

    // Créer la transaction
    const transaction = await Transaction.create([{
      type: 'transfer',
      fromWalletId: fromWallet._id,
      toWalletId: toWallet._id,
      fromUserId,
      toUserId,
      amount,
      fee: 0,
      totalAmount: amount,
      status: 'completed',
      description: description || 'Transfert entre utilisateurs',
      processedAt: new Date()
    }], { session });

    await session.commitTransaction();
    session.endSession();

    logger.info(`Transfert: ${amount} FCFA de ${fromUserId} vers ${toUserId}`);

    return { transaction: transaction[0] };

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    logger.error('Erreur transferFunds:', error);
    throw error;
  }
};

/**
 * Payer depuis le wallet (pour commandes)
 */
const payFromWallet = async (userId, amount, orderId, description) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const wallet = await Wallet.findOne({ userId }).session(session);

    if (!wallet) {
      throw new Error('Wallet introuvable.');
    }

    if (!wallet.canSpend(amount)) {
      throw new Error('Solde insuffisant.');
    }

    // Débiter le wallet (le montant ira en escrow)
    wallet.balance.available -= amount;
    wallet.balance.pending += amount;
    wallet.stats.totalTransactions += 1;
    await wallet.save();

    // Créer la transaction
    const transaction = await Transaction.create([{
      type: 'payment',
      fromWalletId: wallet._id,
      fromUserId: userId,
      amount,
      fee: 0,
      totalAmount: amount,
      status: 'completed',
      relatedOrderId: orderId,
      description: description || 'Paiement commande',
      processedAt: new Date()
    }], { session });

    await session.commitTransaction();
    session.endSession();

    logger.info(`Paiement wallet: ${amount} FCFA pour order ${orderId}`);

    return { transaction: transaction[0] };

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    logger.error('Erreur payFromWallet:', error);
    throw error;
  }
};

module.exports = {
  depositFunds,
  confirmDeposit,
  withdrawFunds,
  transferFunds,
  payFromWallet
};