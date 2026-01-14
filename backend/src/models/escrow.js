const mongoose = require('mongoose');

const escrowSchema = new mongoose.Schema({
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true,
    unique: true
  },
  buyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  amountHeld: {
    type: Number,
    required: true,
    min: 0
  },
  amountReleased: {
    type: Number,
    default: 0,
    min: 0
  },
  
  status: {
    type: String,
    enum: ['active', 'released', 'refunded', 'disputed'],
    default: 'active'
  },
  
  releaseConditions: {
    requiresDeliveryConfirmation: { type: Boolean, default: true },
    autoReleaseAfterDays: { type: Number, default: 7 },
    autoReleaseDate: Date
  },
  
  events: [{
    type: {
      type: String,
      enum: ['created', 'funded', 'released', 'refunded', 'disputed']
    },
    amount: Number,
    timestamp: { type: Date, default: Date.now },
    transactionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Transaction'
    },
    note: String
  }],
  
  dispute: {
    isDisputed: { type: Boolean, default: false },
    reason: String,
    openedAt: Date,
    resolvedAt: Date,
    resolution: {
      type: String,
      enum: ['released_to_seller', 'refunded_to_buyer', 'partial', null]
    }
  },
  
  releasedAt: Date,
  refundedAt: Date,
  
}, { timestamps: true });

// Index
escrowSchema.index({ orderId: 1 });
escrowSchema.index({ buyerId: 1 });
escrowSchema.index({ sellerId: 1 });
escrowSchema.index({ status: 1 });
escrowSchema.index({ 'releaseConditions.autoReleaseDate': 1 });

// Ajouter un événement
escrowSchema.methods.addEvent = function(type, amount, transactionId, note) {
  this.events.push({
    type,
    amount,
    timestamp: new Date(),
    transactionId,
    note
  });
};

// Calculer la date de release automatique
escrowSchema.pre('save', function(next) {
  if (this.isNew && this.releaseConditions.autoReleaseAfterDays) {
    const releaseDate = new Date();
    releaseDate.setDate(releaseDate.getDate() + this.releaseConditions.autoReleaseAfterDays);
    this.releaseConditions.autoReleaseDate = releaseDate;
  }
  next();
});

const Escrow = mongoose.model('Escrow', escrowSchema);

module.exports = Escrow;