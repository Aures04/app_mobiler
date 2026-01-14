const mongoose = require('mongoose');

const installmentSchema = new mongoose.Schema({
  orderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  buyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  installmentNumber: {
    type: Number,
    required: true,
    min: 1
  },
  totalInstallments: {
    type: Number,
    required: true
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
  
  dueDate: {
    type: Date,
    required: true
  },
  
  status: {
    type: String,
    enum: ['pending', 'paid', 'overdue', 'cancelled'],
    default: 'pending'
  },
  
  paidAt: Date,
  transactionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Transaction'
  },
  
  reminders: [{
    type: {
      type: String,
      enum: ['email', 'sms', 'push']
    },
    sentAt: { type: Date, default: Date.now }
  }],
  
}, { timestamps: true });

// Index
installmentSchema.index({ orderId: 1, installmentNumber: 1 });
installmentSchema.index({ buyerId: 1, status: 1 });
installmentSchema.index({ dueDate: 1, status: 1 });
installmentSchema.index({ status: 1 });

// Calculer totalAmount
installmentSchema.pre('save', function(next) {
  if (!this.totalAmount) {
    this.totalAmount = this.amount + this.fee;
  }
  next();
});

// Vérifier si en retard
installmentSchema.methods.isOverdue = function() {
  return this.status === 'pending' && new Date() > this.dueDate;
};

// Ajouter un rappel
installmentSchema.methods.addReminder = function(type) {
  this.reminders.push({ type, sentAt: new Date() });
};

const Installment = mongoose.model('Installment', installmentSchema);

module.exports = Installment;