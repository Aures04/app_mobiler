const mongoose = require('mongoose');

const promotionSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  name: {
    type: String,
    required: true
  },
  description: String,
  
  type: {
    type: String,
    enum: ['percentage', 'fixed_amount', 'free_shipping'],
    required: true
  },
  
  value: {
    type: Number,
    required: true,
    min: 0
  },
  maxDiscount: Number,
  
  conditions: {
    minOrderAmount: { type: Number, default: 0 },
    maxUsesTotal: Number,
    maxUsesPerUser: { type: Number, default: 1 },
    applicableCategories: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category'
    }],
    applicableProducts: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    }],
    newUsersOnly: { type: Boolean, default: false }
  },
  
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  
  stats: {
    totalUses: { type: Number, default: 0 },
    totalDiscount: { type: Number, default: 0 }
  },
  
  isActive: { type: Boolean, default: true }
  
}, { timestamps: true });

// Index
promotionSchema.index({ code: 1 });
promotionSchema.index({ isActive: 1, startDate: 1, endDate: 1 });

// Méthode pour vérifier si la promo est valide
promotionSchema.methods.isValid = function() {
  const now = new Date();
  return this.isActive && 
         now >= this.startDate && 
         now <= this.endDate &&
         (!this.conditions.maxUsesTotal || this.stats.totalUses < this.conditions.maxUsesTotal);
};

const Promotion = mongoose.model('Promotion', promotionSchema);

module.exports = Promotion;