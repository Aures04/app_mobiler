const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0
  },
  totalPrice: {
    type: Number,
    required: true,
    min: 0
  },
  image: String
});

const pricingSchema = new mongoose.Schema({
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  shippingFee: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  tax: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  discount: {
    type: Number,
    required: true,
    min: 0,
    default: 0
  },
  total: {
    type: Number,
    required: true,
    min: 0
  }
});

const paymentSchema = new mongoose.Schema({
  method: {
    type: String,
    enum: ['wallet', 'mobile_money', 'credit_card', 'cash_on_delivery'],
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed', 'refunded'],
    default: 'pending'
  },
  installmentPlan: {
    enabled: { type: Boolean, default: false },
    totalInstallments: Number,
    paidInstallments: { type: Number, default: 0 },
    installmentIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Installment' }]
  },
  transactionId: String,
  paidAt: Date,
  failedReason: String
});

const shippingSchema = new mongoose.Schema({
  address: {
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: { type: String, default: 'Côte d\'Ivoire' }
  },
  method: {
    type: String,
    enum: ['standard', 'express', 'pickup'],
    default: 'standard'
  },
  trackingNumber: String,
  estimatedDelivery: Date,
  shippedAt: Date,
  deliveredAt: Date
});

const timelineEventSchema = new mongoose.Schema({
  status: {
    type: String,
    required: true
  },
  note: String,
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const orderSchema = new mongoose.Schema({
  orderNumber: {
    type: String,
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
  items: [orderItemSchema],
  pricing: pricingSchema,
  payment: paymentSchema,
  shipping: shippingSchema,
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
  escrowId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Escrow'
  },
  timeline: [timelineEventSchema],
  notes: {
    buyer: String,
    seller: String
  },
  cancelledAt: Date,
  cancelReason: String,
  completedAt: Date
}, {
  timestamps: true
});

// Indexes
orderSchema.index({ buyerId: 1, createdAt: -1 });
orderSchema.index({ sellerId: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
orderSchema.index({ orderNumber: 1 });

// Virtual pour le nombre total d'articles
orderSchema.virtual('totalItems').get(function() {
  return this.items.reduce((total, item) => total + item.quantity, 0);
});

// Méthode pour ajouter un événement à la timeline
orderSchema.methods.addTimelineEvent = function(status, note = '') {
  this.timeline.push({
    status,
    note,
    timestamp: new Date()
  });
};

// Middleware pour générer le numéro de commande
orderSchema.pre('save', async function(next) {
  if (this.isNew && !this.orderNumber) {
    const count = await this.constructor.countDocuments();
    this.orderNumber = `ORD${Date.now()}${String(count + 1).padStart(3, '0')}`;
  }
  next();
});

const Order = mongoose.model('Order', orderSchema);

module.exports = Order;
