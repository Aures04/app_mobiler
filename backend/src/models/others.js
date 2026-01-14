const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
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
  
  items: [{
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    variantId: String,
    name: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    image: String
  }],
  
  pricing: {
    subtotal: { type: Number, required: true },
    shippingFee: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true }
  },
  
  payment: {
    method: {
      type: String,
      enum: ['wallet', 'mobile_money', 'mixed'],
      required: true
    },
    installmentPlan: {
      enabled: { type: Boolean, default: false },
      totalInstallments: { type: Number, default: 1 },
      paidInstallments: { type: Number, default: 0 },
      installmentIds: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Installment'
      }]
    },
    status: {
      type: String,
      enum: ['pending', 'partial', 'paid', 'failed'],
      default: 'pending'
    },
    paidAt: Date
  },
  
  escrowId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Escrow'
  },
  
  shipping: {
    address: {
      recipientName: String,
      phone: String,
      street: String,
      city: String,
      region: String,
      country: { type: String, default: 'BJ' },
      postalCode: String
    },
    method: {
      type: String,
      enum: ['pickup', 'delivery'],
      default: 'delivery'
    },
    trackingNumber: String,
    carrier: String,
    estimatedDelivery: Date,
    deliveredAt: Date
  },
  
  status: {
    type: String,
    enum: [
      'pending_payment',
      'paid',
      'processing',
      'shipped',
      'delivered',
      'completed',
      'cancelled',
      'refunded'
    ],
    default: 'pending_payment'
  },
  
  timeline: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    note: String
  }],
  
  buyerNote: String,
  sellerNote: String,
  cancellationReason: String,
  
  promoCode: String,
  discountAmount: { type: Number, default: 0 },
  
  completedAt: Date,
  
}, { timestamps: true });

// Index
orderSchema.index({ orderNumber: 1 });
orderSchema.index({ buyerId: 1, createdAt: -1 });
orderSchema.index({ sellerId: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ 'payment.status': 1 });
orderSchema.index({ createdAt: -1 });

// Générer orderNumber avant sauvegarde
orderSchema.pre('save', function(next) {
  if (!this.orderNumber) {
    const date = new Date();
    const dateStr = date.toISOString().split('T')[0].replace(/-/g, '');
    const randomStr = uuidv4().split('-')[0].toUpperCase();
    this.orderNumber = `ORD-${dateStr}-${randomStr}`;
  }
  next();
});

// Ajouter un événement à la timeline
orderSchema.methods.addTimelineEvent = function(status, note = '') {
  this.timeline.push({
    status,
    timestamp: new Date(),
    note
  });
  this.status = status;
};

// Virtual pour vérifier si l'ordre est complètement payé
orderSchema.virtual('isFullyPaid').get(function() {
  if (!this.payment.installmentPlan.enabled) {
    return this.payment.status === 'paid';
  }
  return this.payment.installmentPlan.paidInstallments === 
         this.payment.installmentPlan.totalInstallments;
});

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;