const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['deposit', 'withdrawal', 'transfer', 'payment', 'refund', 'commission'],
    required: true
  },
  
  fromWalletId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Wallet'
  },
  toWalletId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Wallet'
  },
  fromUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  toUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  fee: {
    type: Number,
    default: 0,
    min: 0
  },
  totalAmount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'XOF'
  },
  
  relatedOrderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },
  relatedInstallmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Installment'
  },
  relatedEscrowId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Escrow'
  },
  
  externalPayment: {
    provider: {
      type: String,
      enum: ['moov_money', 'mtn_money', 'celtis_cash', null]
    },
    transactionId: String,
    phoneNumber: String,
    status: {
      type: String,
      enum: ['pending', 'success', 'failed']
    },
    webhookData: mongoose.Schema.Types.Mixed
  },
  
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'cancelled'],
    default: 'pending'
  },
  
  description: String,
  metadata: mongoose.Schema.Types.Mixed,
  
  processedAt: Date,
  
}, { timestamps: true });

// Index
transactionSchema.index({ fromUserId: 1, createdAt: -1 });
transactionSchema.index({ toUserId: 1, createdAt: -1 });
transactionSchema.index({ status: 1 });
transactionSchema.index({ type: 1 });
transactionSchema.index({ relatedOrderId: 1 });
transactionSchema.index({ 'externalPayment.transactionId': 1 });

// Calculer totalAmount avant sauvegarde
transactionSchema.pre('save', function(next) {
  if (!this.totalAmount) {
    this.totalAmount = this.amount + this.fee;
  }
  next();
});

const Transaction = mongoose.model('Transaction', transactionSchema);

module.exports = Transaction;