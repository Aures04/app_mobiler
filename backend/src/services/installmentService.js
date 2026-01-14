const Installment = require('../models/installments');
const logger = require('../utils/logger');

/**
 * Créer un plan de paiement échelonné
 */
const createInstallmentPlan = async (orderId, buyerId, totalAmount, numberOfInstallments = 3) => {
  try {
    // Vérifier le nombre de tranches (max 4)
    if (numberOfInstallments < 2 || numberOfInstallments > 4) {
      throw new Error('Nombre de tranches invalide (2-4).');
    }

    // Calculer le montant par tranche
    const baseAmount = Math.floor(totalAmount / numberOfInstallments);
    const remainder = totalAmount - (baseAmount * numberOfInstallments);

    const installments = [];
    const now = new Date();

    for (let i = 1; i <= numberOfInstallments; i++) {
      // Première tranche : aujourd'hui
      // Tranches suivantes : tous les 15 jours
      const daysToAdd = (i - 1) * 15;
      const dueDate = new Date(now);
      dueDate.setDate(dueDate.getDate() + daysToAdd);

      // Première tranche prend le reste
      const amount = i === 1 ? baseAmount + remainder : baseAmount;

      const installment = await Installment.create({
        orderId,
        buyerId,
        installmentNumber: i,
        totalInstallments: numberOfInstallments,
        amount,
        fee: 0, // Pas de frais pour simplifier
        dueDate,
        status: 'pending'
      });

      installments.push(installment);
    }

    logger.info(`Plan de paiement créé pour commande ${orderId}: ${numberOfInstallments} tranches`);

    return installments;

  } catch (error) {
    logger.error('Erreur createInstallmentPlan:', error);
    throw error;
  }
};

/**
 * Marquer une tranche comme payée
 */
const markInstallmentAsPaid = async (installmentId, transactionId) => {
  try {
    const installment = await Installment.findById(installmentId);

    if (!installment) {
      throw new Error('Tranche introuvable.');
    }

    if (installment.status === 'paid') {
      throw new Error('Tranche déjà payée.');
    }

    installment.status = 'paid';
    installment.paidAt = new Date();
    installment.transactionId = transactionId;
    await installment.save();

    logger.info(`Tranche ${installmentId} payée`);

    return installment;

  } catch (error) {
    logger.error('Erreur markInstallmentAsPaid:', error);
    throw error;
  }
};

/**
 * Vérifier les tranches en retard
 */
const checkOverdueInstallments = async () => {
  try {
    const now = new Date();

    const overdueInstallments = await Installment.find({
      status: 'pending',
      dueDate: { $lt: now }
    }).populate('buyerId', 'email phone profile.firstName profile.lastName');

    for (const installment of overdueInstallments) {
      installment.status = 'overdue';
      await installment.save();

      // TODO: Envoyer notification
      logger.warn(`Tranche ${installment._id} en retard pour user ${installment.buyerId.email}`);
    }

    logger.info(`${overdueInstallments.length} tranches en retard détectées`);

    return overdueInstallments;

  } catch (error) {
    logger.error('Erreur checkOverdueInstallments:', error);
    throw error;
  }
};

/**
 * Obtenir les tranches d'une commande
 */
const getOrderInstallments = async (orderId) => {
  try {
    const installments = await Installment.find({ orderId }).sort({ installmentNumber: 1 });
    return installments;
  } catch (error) {
    logger.error('Erreur getOrderInstallments:', error);
    throw error;
  }
};

/**
 * Obtenir la prochaine tranche à payer
 */
const getNextInstallment = async (orderId) => {
  try {
    const installment = await Installment.findOne({
      orderId,
      status: 'pending'
    }).sort({ installmentNumber: 1 });

    return installment;
  } catch (error) {
    logger.error('Erreur getNextInstallment:', error);
    throw error;
  }
};

module.exports = {
  createInstallmentPlan,
  markInstallmentAsPaid,
  checkOverdueInstallments,
  getOrderInstallments,
  getNextInstallment
};