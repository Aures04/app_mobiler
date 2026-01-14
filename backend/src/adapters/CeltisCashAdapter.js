const BasePaymentAdapter = require('./BasePaymentAdapter');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

/**
 * Adapter pour Celtis Cash
 * Mode SANDBOX
 */
class CeltisCashAdapter extends BasePaymentAdapter {
  constructor() {
    super({
      apiUrl: process.env.CELTIS_CASH_API_URL,
      apiKey: process.env.CELTIS_CASH_API_KEY,
      merchantCode: process.env.CELTIS_CASH_MERCHANT_CODE
    });

    this.client = axios.create({
      baseURL: this.config.apiUrl,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`
      },
      timeout: 30000
    });
  }

  validatePhoneNumber(phoneNumber) {
    // Format Celtis: +229 XX XX XX XX
    const celtisRegex = /^\+229\d{8}$/;
    return celtisRegex.test(phoneNumber.replace(/\s/g, ''));
  }

  async initiateDeposit(phoneNumber, amount, userId) {
    try {
      if (!this.validatePhoneNumber(phoneNumber)) {
        throw new Error('Numéro Celtis Cash invalide');
      }

      const isSandbox = process.env.NODE_ENV !== 'production';

      if (isSandbox) {
        const transactionId = `CELTIS_${uuidv4()}`;

        logger.info(`[SANDBOX] Celtis Cash - Dépôt simulé: ${amount} FCFA vers ${phoneNumber}`);

        return {
          transactionId,
          status: 'pending',
          message: 'SANDBOX: Transaction Celtis en attente'
        };

      } else {
        const response = await this.client.post('/payment/initiate', {
          merchantCode: this.config.merchantCode,
          phoneNumber,
          amount,
          currency: 'XOF',
          reference: `DEP_${userId}_${Date.now()}`,
          description: 'Recharge wallet marketplace',
          callbackUrl: `${process.env.BACKEND_URL}/api/webhooks/celtis-cash`
        });

        return {
          transactionId: response.data.transactionId || response.data.reference,
          status: response.data.status,
          paymentUrl: response.data.paymentUrl
        };
      }

    } catch (error) {
      logger.error('Erreur Celtis Cash initiateDeposit:', error);
      throw new Error(`Erreur Celtis Cash: ${error.message}`);
    }
  }

  async initiateWithdrawal(phoneNumber, amount, userId) {
    try {
      if (!this.validatePhoneNumber(phoneNumber)) {
        throw new Error('Numéro Celtis Cash invalide');
      }

      const isSandbox = process.env.NODE_ENV !== 'production';

      if (isSandbox) {
        const transactionId = `CELTIS_WD_${uuidv4()}`;

        logger.info(`[SANDBOX] Celtis Cash - Retrait simulé: ${amount} FCFA vers ${phoneNumber}`);

        return {
          transactionId,
          status: 'pending'
        };

      } else {
        const response = await this.client.post('/payout/initiate', {
          merchantCode: this.config.merchantCode,
          phoneNumber,
          amount,
          currency: 'XOF',
          reference: `WD_${userId}_${Date.now()}`,
          description: 'Retrait wallet'
        });

        return {
          transactionId: response.data.transactionId,
          status: response.data.status
        };
      }

    } catch (error) {
      logger.error('Erreur Celtis Cash initiateWithdrawal:', error);
      throw new Error(`Erreur Celtis Cash: ${error.message}`);
    }
  }

  async checkStatus(transactionId) {
    try {
      const isSandbox = process.env.NODE_ENV !== 'production';

      if (isSandbox) {
        logger.info(`[SANDBOX] Celtis Cash - Vérification statut: ${transactionId}`);

        return {
          status: 'success',
          transactionId,
          data: {}
        };

      } else {
        const response = await this.client.get(`/transaction/status/${transactionId}`);

        return {
          status: response.data.status,
          transactionId,
          data: response.data
        };
      }

    } catch (error) {
      logger.error('Erreur Celtis Cash checkStatus:', error);
      throw new Error(`Erreur Celtis Cash: ${error.message}`);
    }
  }
}

module.exports = CeltisCashAdapter;