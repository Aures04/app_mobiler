const BasePaymentAdapter = require('./BasePaymentAdapter');
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

/**
 * Adapter pour MTN Mobile Money
 * Mode SANDBOX
 */
class MTNMoneyAdapter extends BasePaymentAdapter {
  constructor() {
    super({
      apiUrl: process.env.MTN_MONEY_API_URL,
      subscriptionKey: process.env.MTN_MONEY_SUBSCRIPTION_KEY,
      apiUser: process.env.MTN_MONEY_API_USER,
      apiKey: process.env.MTN_MONEY_API_KEY,
      targetEnvironment: process.env.MTN_MONEY_TARGET_ENVIRONMENT || 'sandbox'
    });

    this.client = axios.create({
      baseURL: this.config.apiUrl,
      headers: {
        'Content-Type': 'application/json',
        'Ocp-Apim-Subscription-Key': this.config.subscriptionKey,
        'X-Target-Environment': this.config.targetEnvironment
      },
      timeout: 30000
    });
  }

  validatePhoneNumber(phoneNumber) {
    // Format MTN: +229 XX XX XX XX (varie selon le pays)
    const mtnRegex = /^\+229\d{8}$/;
    return mtnRegex.test(phoneNumber.replace(/\s/g, ''));
  }

  async initiateDeposit(phoneNumber, amount, userId) {
    try {
      if (!this.validatePhoneNumber(phoneNumber)) {
        throw new Error('Numéro MTN invalide');
      }

      const isSandbox = this.config.targetEnvironment === 'sandbox';

      if (isSandbox) {
        const transactionId = `MTN_${uuidv4()}`;

        logger.info(`[SANDBOX] MTN Money - Dépôt simulé: ${amount} FCFA vers ${phoneNumber}`);

        return {
          transactionId,
          status: 'pending',
          message: 'SANDBOX: Transaction MTN en attente'
        };

      } else {
        // Production API call
        const referenceId = uuidv4();

        const response = await this.client.post('/collection/v1_0/requesttopay', {
          amount: amount.toString(),
          currency: 'XOF',
          externalId: `DEP_${userId}_${Date.now()}`,
          payer: {
            partyIdType: 'MSISDN',
            partyId: phoneNumber.replace('+229', '229')
          },
          payerMessage: 'Recharge wallet marketplace',
          payeeNote: `Deposit for user ${userId}`
        }, {
          headers: {
            'X-Reference-Id': referenceId
          }
        });

        return {
          transactionId: referenceId,
          status: 'pending'
        };
      }

    } catch (error) {
      logger.error('Erreur MTN Money initiateDeposit:', error);
      throw new Error(`Erreur MTN Money: ${error.message}`);
    }
  }

  async initiateWithdrawal(phoneNumber, amount, userId) {
    try {
      if (!this.validatePhoneNumber(phoneNumber)) {
        throw new Error('Numéro MTN invalide');
      }

      const isSandbox = this.config.targetEnvironment === 'sandbox';

      if (isSandbox) {
        const transactionId = `MTN_WD_${uuidv4()}`;

        logger.info(`[SANDBOX] MTN Money - Retrait simulé: ${amount} FCFA vers ${phoneNumber}`);

        return {
          transactionId,
          status: 'pending'
        };

      } else {
        const referenceId = uuidv4();

        const response = await this.client.post('/disbursement/v1_0/transfer', {
          amount: amount.toString(),
          currency: 'XOF',
          externalId: `WD_${userId}_${Date.now()}`,
          payee: {
            partyIdType: 'MSISDN',
            partyId: phoneNumber.replace('+229', '229')
          },
          payerMessage: 'Retrait wallet',
          payeeNote: `Withdrawal for user ${userId}`
        }, {
          headers: {
            'X-Reference-Id': referenceId
          }
        });

        return {
          transactionId: referenceId,
          status: 'pending'
        };
      }

    } catch (error) {
      logger.error('Erreur MTN Money initiateWithdrawal:', error);
      throw new Error(`Erreur MTN Money: ${error.message}`);
    }
  }

  async checkStatus(transactionId) {
    try {
      const isSandbox = this.config.targetEnvironment === 'sandbox';

      if (isSandbox) {
        logger.info(`[SANDBOX] MTN Money - Vérification statut: ${transactionId}`);

        return {
          status: 'success',
          transactionId,
          data: {}
        };

      } else {
        const response = await this.client.get(`/collection/v1_0/requesttopay/${transactionId}`);

        return {
          status: response.data.status.toLowerCase(),
          transactionId,
          data: response.data
        };
      }

    } catch (error) {
      logger.error('Erreur MTN Money checkStatus:', error);
      throw new Error(`Erreur MTN Money: ${error.message}`);
    }
  }
}

module.exports = MTNMoneyAdapter;