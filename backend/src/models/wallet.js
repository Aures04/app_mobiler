const mongoose = require('mongoose');

const walletSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  
  balance: {
    available: {
      type: Number,
      default: 0,
      min: [0, 'Le solde ne peut pas être négatif']
    },
    pending: {
      type: Number,
      default: 0,
      min: [0, 'Le solde pending ne peut pas être négatif']
    },
    total: {
      type: Number,
      default: 0
    }
  },
  
  currency: {
    type: String,
    default: 'XOF',
    enum: ['XOF']
  },
  
  limits: {
    dailySpending: {
      type: Number,
      default: Number(process.env.DEFAULT_DAILY_SPENDING_LIMIT) || 1000000
    },
    monthlySpending: {
      type: Number,
      default: 5000000
    },
    maxBalance: {
      type: Number,
      default: Number(process.env.DEFAULT_WALLET_MAX_BALANCE) || 5000000
    }
  },
  
  stats: {
    totalDeposits: { type: Number, default: 0 },
    totalWithdrawals: { type: Number, default: 0 },
    totalTransactions: { type: Number, default: 0 }
  },
  
  isActive: { type: Boolean, default: true },
  isFrozen: { type: Boolean, default: false },
  frozenReason: String,
  
}, { timestamps: true });

// Index
walletSchema.index({ userId: 1 });
walletSchema.index({ 'balance.available': -1 });

// Calculer le total avant sauvegarde
walletSchema.pre('save', function(next) {
  this.balance.total = this.balance.available + this.balance.pending;
  next();
});

// Méthode pour vérifier si le wallet peut recevoir des fonds
walletSchema.methods.canReceive = function(amount) {
  return !this.isFrozen && 
         this.isActive && 
         (this.balance.total + amount) <= this.limits.maxBalance;
};

// Méthode pour vérifier si le wallet peut dépenser
walletSchema.methods.canSpend = function(amount) {
  return !this.isFrozen && 
         this.isActive && 
         this.balance.available >= amount;
};

const Wallet = mongoose.model('Wallet', walletSchema);

module.exports = Wallet;