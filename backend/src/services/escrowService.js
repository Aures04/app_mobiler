const Escrow = require('../models/escrow');
const Wallet = require('../models/wallet');
const Transaction = require('../models/transaction');
const User = require('../models/user');
const logger = require('../utils/logger');
const mongoose = require('mongoose');

/**
 * Créer un compte escrow pour une commande
 */
const createEscrow = async (orderId, buyerId, sellerId, totalAmount) => {
  try {
    const escrow = await Escrow.create({
      orderId,
      buyerId,
      sellerId,
      totalAmount,
      amountHeld: 0,
      amountReleased: 0,
      status: 'active',
      releaseConditions: {
        requiresDeliveryConfirmation: true,
        autoReleaseAfterDays: 7
      }
    });

    escrow.addEvent('created', 0, null, 'Escrow créé');
    await escrow.save();

    logger.info(`Escrow créé pour commande ${orderId}: ${totalAmount} FCFA`);

    return escrow;

  } catch (error) {
    logger.error('Erreur createEscrow:', error);
    throw error;
  }
};

/**
 * Alimenter l'escrow (lors d'un paiement)
 */
const fundEscrow = async (escrowId, amount, transactionId) => {
  try {
    const escrow = await Escrow.findById(escrowId);

    if (!escrow) {
      throw new Error('Escrow introuvable.');
    }

    if (escrow.status !== 'active') {
      throw new Error('Escrow non actif.');
    }

    escrow.amountHeld += amount;
    escrow.addEvent('funded', amount, transactionId, `Ajout de ${amount} FCFA`);
    await escrow.save();

    logger.info(`Escrow ${escrowId} alimenté: +${amount} FCFA`);

    return escrow;

  } catch (error) {
    logger.error('Erreur fundEscrow:', error);
    throw error;
  }
};

/**
 * Débloquer l'escrow et transférer au vendeur
 */
const releaseEscrow = async (escrowId, sellerId) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const escrow = await Escrow.findById(escrowId).session(session);

    if (!escrow) {
      throw new Error('Escrow introuvable.');
    }

    if (escrow.status !== 'active') {
      throw new Error('Escrow déjà traité.');
    }

    if (escrow.amountHeld === 0) {
      throw new Error('Aucun fonds à débloquer.');
    }

    const sellerWallet = await Wallet.findOne({ userId: sellerId }).session(session);
    const buyerWallet = await Wallet.findOne({ userId: escrow.buyerId }).session(session);
    const seller = await User.findById(sellerId).session(session);

    if (!sellerWallet || !seller) {
      throw new Error('Wallet vendeur introuvable.');
    }

    // Calculer la commission
    const commissionRate = seller.sellerInfo?.commission || 5;
    const commissionAmount = Math.floor((escrow.amountHeld * commissionRate) / 100);
    const sellerAmount = escrow.amountHeld - commissionAmount;

    // Transférer au vendeur
    buyerWallet.balance.pending -= escrow.amountHeld;
    sellerWallet.balance.available += sellerAmount;
    await buyerWallet.save();
    await sellerWallet.save();

    // Créer les transactions
    const transferTransaction = await Transaction.create([{
      type: 'payment',
      fromWalletId: buyerWallet._id,
      toWalletId: sellerWallet._id,
      fromUserId: escrow.buyerId,
      toUserId: sellerId,
      amount: sellerAmount,
      fee: 0,
      totalAmount: sellerAmount,
      status: 'completed',
      relatedOrderId: escrow.orderId,
      relatedEscrowId: escrow._id,
      description: 'Paiement vendeur (escrow release)',
      processedAt: new Date()
    }], { session });

    // Transaction de commission
    if (commissionAmount > 0) {
      await Transaction.create([{
        type: 'commission',
        fromWalletId: buyerWallet._id,
        fromUserId: escrow.buyerId,
        amount: commissionAmount,
        fee: 0,
        totalAmount: commissionAmount,
        status: 'completed',
        relatedOrderId: escrow.orderId,
        description: `Commission marketplace (${commissionRate}%)`,
        processedAt: new Date()
      }], { session });
    }

    // Mettre à jour l'escrow
    escrow.amountReleased = escrow.amountHeld;
    escrow.amountHeld = 0;
    escrow.status = 'released';
    escrow.releasedAt = new Date();
    escrow.addEvent('released', sellerAmount, transferTransaction[0]._id, `Fonds transférés au vendeur`);
    await escrow.save();

    // Mettre à jour les stats vendeur
    seller.sellerInfo.totalSales += sellerAmount;
    await seller.save();

    await session.commitTransaction();
    session.endSession();

    logger.info(`Escrow ${escrowId} débloqué: ${sellerAmount} FCFA au vendeur, ${commissionAmount} FCFA commission`);

    return escrow;

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    logger.error('Erreur releaseEscrow:', error);
    throw error;
  }
};

/**
 * Rembourser l'acheteur (annulation)
 */
const refundEscrow = async (escrowId, reason) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const escrow = await Escrow.findById(escrowId).session(session);

    if (!escrow) {
      throw new Error('Escrow introuvable.');
    }

    if (escrow.status !== 'active') {
      throw new Error('Escrow déjà traité.');
    }

    if (escrow.amountHeld === 0) {
      throw new Error('Aucun fonds à rembourser.');
    }

    const buyerWallet = await Wallet.findOne({ userId: escrow.buyerId }).session(session);

    if (!buyerWallet) {
      throw new Error('Wallet acheteur introuvable.');
    }

    // Rembourser l'acheteur
    buyerWallet.balance.pending -= escrow.amountHeld;
    buyerWallet.balance.available += escrow.amountHeld;
    await buyerWallet.save();

    // Créer la transaction
    const refundTransaction = await Transaction.create([{
      type: 'refund',
      toWalletId: buyerWallet._id,
      toUserId: escrow.buyerId,
      amount: escrow.amountHeld,
      fee: 0,
      totalAmount: escrow.amountHeld,
      status: 'completed',
      relatedOrderId: escrow.orderId,
      relatedEscrowId: escrow._id,
      description: `Remboursement: ${reason}`,
      processedAt: new Date()
    }], { session });

    // Mettre à jour l'escrow
    const amountToRefund = escrow.amountHeld;
    escrow.amountHeld = 0;
    escrow.status = 'refunded';
    escrow.refundedAt = new Date();
    escrow.addEvent('refunded', amountToRefund, refundTransaction[0]._id, reason);
    await escrow.save();

    await session.commitTransaction();
    session.endSession();

    logger.info(`Escrow ${escrowId} remboursé: ${amountToRefund} FCFA à l'acheteur`);

    return escrow;

  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    logger.error('Erreur refundEscrow:', error);
    throw error;
  }
};

module.exports = {
  createEscrow,
  fundEscrow,
  releaseEscrow,
  refundEscrow
};