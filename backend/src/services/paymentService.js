const MoovMoneyAdapter = require('../adapters/MoovMoneyAdapter');
const MTNMoneyAdapter = require('../adapters/MTNMoneyAdapter');
const CeltisCashAdapter = require('../adapters/CeltisCashAdapter');
const logger = require('../utils/logger');

/**
 * Obtenir l'adapter approprié selon le provider
 */
const getAdapter = (provider) => {
  switch (provider) {
    case 'moov_money':
      return new MoovMoneyAdapter();
    case 'mtn_money':
      return new MTNMoneyAdapter();
    case 'celtis_cash':
      return new CeltisCashAdapter();
    default:
      throw new Error(`Provider ${provider} non supporté.`);
  }
};

/**
 * Initier un dépôt (recharge wallet)
 */
const initiateDeposit = async (provider, phoneNumber, amount, userId) => {
  try {
    const adapter = getAdapter(provider);
    const result = await adapter.initiateDeposit(phoneNumber, amount, userId);

    logger.info(`Dépôt initié via ${provider}: ${amount} FCFA pour user ${userId}`);

    return result;

  } catch (error) {
    logger.error(`Erreur initiateDeposit ${provider}:`, error);
    throw error;
  }
};

/**
 * Initier un retrait
 */
const initiateWithdrawal = async (provider, phoneNumber, amount, userId) => {
  try {
    const adapter = getAdapter(provider);
    const result = await adapter.initiateWithdrawal(phoneNumber, amount, userId);

    logger.info(`Retrait initié via ${provider}: ${amount} FCFA pour user ${userId}`);

    return result;

  } catch (error) {
    logger.error(`Erreur initiateWithdrawal ${provider}:`, error);
    throw error;
  }
};

/**
 * Vérifier le statut d'une transaction
 */
const checkTransactionStatus = async (provider, transactionId) => {
  try {
    const adapter = getAdapter(provider);
    const status = await adapter.checkStatus(transactionId);

    return status;

  } catch (error) {
    logger.error(`Erreur checkTransactionStatus ${provider}:`, error);
    throw error;
  }
};

module.exports = {
  initiateDeposit,
  initiateWithdrawal,
  checkTransactionStatus
};