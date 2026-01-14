/**
 * Classe de base pour tous les adapters de paiement
 * Définit l'interface commune
 */
class BasePaymentAdapter {
  constructor(config) {
    this.config = config;
  }

  /**
   * Initier un dépôt (recharge)
   * @param {string} phoneNumber - Numéro de téléphone
   * @param {number} amount - Montant en FCFA
   * @param {string} userId - ID utilisateur
   * @returns {Promise<{transactionId: string, paymentUrl?: string}>}
   */
  async initiateDeposit(phoneNumber, amount, userId) {
    throw new Error('Méthode initiateDeposit() doit être implémentée');
  }

  /**
   * Initier un retrait
   * @param {string} phoneNumber - Numéro de téléphone
   * @param {number} amount - Montant en FCFA
   * @param {string} userId - ID utilisateur
   * @returns {Promise<{transactionId: string}>}
   */
  async initiateWithdrawal(phoneNumber, amount, userId) {
    throw new Error('Méthode initiateWithdrawal() doit être implémentée');
  }

  /**
   * Vérifier le statut d'une transaction
   * @param {string} transactionId - ID de la transaction
   * @returns {Promise<{status: string, data: object}>}
   */
  async checkStatus(transactionId) {
    throw new Error('Méthode checkStatus() doit être implémentée');
  }

  /**
   * Valider un numéro de téléphone selon le format du provider
   * @param {string} phoneNumber
   * @returns {boolean}
   */
  validatePhoneNumber(phoneNumber) {
    throw new Error('Méthode validatePhoneNumber() doit être implémentée');
  }
}

module.exports = BasePaymentAdapter;