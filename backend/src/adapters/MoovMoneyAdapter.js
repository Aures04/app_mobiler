const BasePaymentAdapter = require('./BasePaymentAdapter');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

/**
 * Adapter pour Moov Money
 * Mode SANDBOX pour développement
 */
class MoovMoneyAdapter extends BasePaymentAdapter {
  constructor() {
    super({
      apiUrl: process.env.MOOV_MONEY_API_URL,
      apiKey: process.env.MOOV_MONEY_API_KEY,
      apiSecret: process.env.MOOV_MONEY_API_SECRET,
      merchantId: process.env.MOOV_MONEY_MERCHANT_ID
    });

    this.client = axios.create({
      baseURL: this.config.apiUrl,
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': this.config.apiKey
      },
      timeout: 30000
    });
  }

  /**
   * Valider le numéro Moov Money
   */
  validatePhoneNumber(phoneNumber) {
    // Format Moov: +229 97/01/XX XX XX XX
    const moovRegex = /^\+229(97|01)\d{6}$/;
    return moovRegex.test(phoneNumber.replace(/\s/g, ''));
  }

  /**
   * Initier un dépôt (recharge wallet)
   */
  async initiateDeposit(phoneNumber, amount, userId) {
    try {
      if (!this.validatePhoneNumber(phoneNumber)) {
        throw new Error('Numéro Moov Money invalide');
      }

      // MODE SANDBOX : Simulation
      const isSandbox = process.env.NODE_ENV !== 'production';

      if (isSandbox) {
        // Simuler une réponse API
        const transactionId = `MOOV_${uuidv4()}`;

        logger.info(`[SANDBOX] Moov Money - Dépôt simulé: ${amount} FCFA vers ${phoneNumber}`);

        return {
          transactionId,
          status: 'pending',
          message: 'SANDBOX: Transaction en attente de confirmation sur le téléphone',
          paymentUrl: null
        };

      } else {
        // PRODUCTION : Appel API réel
        const response = await this.client.post('/deposit', {
          merchantId: this.config.merchantId,
          phoneNumber,
          amount,
          currency: 'XOF',
          reference: `DEP_${userId}_${Date.now()}`,
          callbackUrl: `${process.env.BACKEND_URL}/api/webhooks/moov-money`
        });

        return {
          transactionId: response.data.transactionId,
          status: response.data.status,
          paymentUrl: response.data.paymentUrl
        };
      }

    } catch (error) {
      logger.error('Erreur Moov Money initiateDeposit:', error);
      throw new Error(`Erreur Moov Money: ${error.message}`);
    }
  }

  /**
   * Initier un retrait
   */
  async initiateWithdrawal(phoneNumber, amount, userId) {
    try {
      if (!this.validatePhoneNumber(phoneNumber)) {
        throw new Error('Numéro Moov Money invalide');
      }

      const isSandbox = process.env.NODE_ENV !== 'production';

      if (isSandbox) {
        const transactionId = `MOOV_WD_${uuidv4()}`;

        logger.info(`[SANDBOX] Moov Money - Retrait simulé: ${amount} FCFA vers ${phoneNumber}`);

        return {
          transactionId,
          status: 'pending',
          message: 'SANDBOX: Retrait en cours de traitement'
        };

      } else {
        const response = await this.client.post('/withdrawal', {
          merchantId: this.config.merchantId,
          phoneNumber,
          amount,
          currency: 'XOF',
          reference: `WD_${userId}_${Date.now()}`
        });

        return {
          transactionId: response.data.transactionId,
          status: response.data.status
        };
      }

    } catch (error) {
      logger.error('Erreur Moov Money initiateWithdrawal:', error);
      throw new Error(`Erreur Moov Money: ${error.message}`);
    }
  }

  /**
   * Vérifier le statut d'une transaction
   */
  async checkStatus(transactionId) {
    try {
      const isSandbox = process.env.NODE_ENV !== 'production';

      if (isSandbox) {
        // En sandbox, simuler un succès après quelques secondes
        logger.info(`[SANDBOX] Moov Money - Vérification statut: ${transactionId}`);

        return {
          status: 'success',
          transactionId,
          data: {
            amount: 0,
            timestamp: new Date()
          }
        };

      } else {
        const response = await this.client.get(`/transactions/${transactionId}`);

        return {
          status: response.data.status,
          transactionId,
          data: response.data
        };
      }

    } catch (error) {
      logger.error('Erreur Moov Money checkStatus:', error);
      throw new Error(`Erreur Moov Money: ${error.message}`);
    }
  }
}

module.exports = MoovMoneyAdapter;