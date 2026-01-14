const Order = require('../models/order');
const walletService = require('./walletService');
const escrowService = require('./escrowService');
const installmentService = require('./installmentService');
const paymentService = require('./paymentService');
const logger = require('../utils/logger');

/**
 * Traiter un paiement de commande
 */
const processPayment = async (order, userId, paymentSource, installmentNumber = null) => {
  try {
    let amountToPay;
    let installment;

    // Déterminer le montant à payer
    if (order.payment.installmentPlan.enabled) {
      // Paiement échelonné
      if (installmentNumber) {
        // Payer une tranche spécifique
        const installments = await installmentService.getOrderInstallments(order._id);
        installment = installments.find(i => i.installmentNumber === installmentNumber);

        if (!installment) {
          throw new Error('Tranche introuvable.');
        }

        if (installment.status === 'paid') {
          throw new Error('Tranche déjà payée.');
        }

        amountToPay = installment.totalAmount;

      } else {
        // Payer la prochaine tranche
        installment = await installmentService.getNextInstallment(order._id);

        if (!installment) {
          throw new Error('Aucune tranche en attente.');
        }

        amountToPay = installment.totalAmount;
      }

    } else {
      // Paiement en une fois
      if (order.payment.status === 'paid') {
        throw new Error('Commande déjà payée.');
      }

      amountToPay = order.pricing.total;
    }

    let transaction;

    // Effectuer le paiement selon la source
    if (paymentSource === 'wallet') {
      // Paiement via wallet
      const paymentResult = await walletService.payFromWallet(
        userId,
        amountToPay,
        order._id,
        installment ? `Paiement tranche ${installment.installmentNumber}/${installment.totalInstallments}` : 'Paiement commande'
      );

      transaction = paymentResult.transaction;

      // Alimenter l'escrow
      await escrowService.fundEscrow(order.escrowId, amountToPay, transaction._id);

    } else if (paymentSource === 'mobile_money') {
      // Paiement via Mobile Money (à implémenter)
      throw new Error('Paiement Mobile Money direct non implémenté (utilisez le dépôt wallet).');

    } else {
      throw new Error('Source de paiement invalide.');
    }

    // Mettre à jour le statut
    if (order.payment.installmentPlan.enabled && installment) {
      // Marquer la tranche comme payée
      await installmentService.markInstallmentAsPaid(installment._id, transaction._id);

      order.payment.installmentPlan.paidInstallments += 1;

      // Vérifier si toutes les tranches sont payées
      if (order.payment.installmentPlan.paidInstallments === order.payment.installmentPlan.totalInstallments) {
        order.payment.status = 'paid';
        order.payment.paidAt = new Date();
        order.addTimelineEvent('paid', 'Commande entièrement payée');
        order.addTimelineEvent('processing', 'Commande en préparation');
      } else {
        order.payment.status = 'partial';
      }

    } else {
      // Paiement complet
      order.payment.status = 'paid';
      order.payment.paidAt = new Date();
      order.addTimelineEvent('paid', 'Commande payée');
      order.addTimelineEvent('processing', 'Commande en préparation');
    }

    await order.save();

    logger.info(`Paiement traité pour commande ${order.orderNumber}: ${amountToPay} FCFA`);

    return {
      success: true,
      message: order.payment.status === 'paid' ? 'Commande payée avec succès' : 'Tranche payée avec succès',
      data: {
        order,
        transaction,
        installment
      }
    };

  } catch (error) {
    logger.error('Erreur processPayment:', error);
    throw error;
  }
};

module.exports = {
  processPayment
};