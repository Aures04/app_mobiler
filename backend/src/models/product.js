const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  sellerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  
  name: {
    type: String,
    required: [true, 'Nom du produit requis'],
    trim: true
  },
  slug: {
    type: String,
    unique: true
  },
  description: {
    type: String,
    required: [true, 'Description requise']
  },
  shortDescription: String,
  
  pricing: {
    basePrice: {
      type: Number,
      required: [true, 'Prix requis'],
      min: [0, 'Prix minimum 0']
    },
    currency: { type: String, default: 'XOF' },
    salePrice: { type: Number, min: 0 },
    isOnSale: { type: Boolean, default: false },
    saleStartDate: Date,
    saleEndDate: Date
  },
  
  inventory: {
    quantity: {
      type: Number,
      required: true,
      min: [0, 'Stock minimum 0'],
      default: 0
    },
    lowStockThreshold: { type: Number, default: 10 },
    trackInventory: { type: Boolean, default: true }
  },
  
  images: [{
    url: { type: String, required: true },
    alt: String,
    isPrimary: { type: Boolean, default: false },
    order: { type: Number, default: 0 }
  }],
  
  attributes: [{
    name: String,
    value: String
  }],
  
  variants: [{
    sku: String,
    attributes: mongoose.Schema.Types.Mixed,
    price: Number,
    quantity: Number
  }],
  
  shipping: {
    isShippable: { type: Boolean, default: true },
    weight: Number,
    dimensions: {
      length: Number,
      width: Number,
      height: Number
    },
    shippingFee: { type: Number, default: 0 }
  },
  
  installmentOptions: {
    enabled: { type: Boolean, default: true },
    minAmount: { type: Number, default: 10000 },
    maxInstallments: { type: Number, default: 4 },
    plans: [{
      installments: Number,
      feePercentage: { type: Number, default: 0 }
    }]
  },
  
  tags: [String],
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  
  stats: {
    views: { type: Number, default: 0 },
    sales: { type: Number, default: 0 },
    rating: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0 }
    }
  },
  
}, { timestamps: true });

// Index
productSchema.index({ sellerId: 1 });
productSchema.index({ categoryId: 1 });
productSchema.index({ slug: 1 });
productSchema.index({ isActive: 1, isFeatured: -1 });
productSchema.index({ 'pricing.basePrice': 1 });
productSchema.index({ tags: 1 });
productSchema.index({ createdAt: -1 });

// Générer slug automatiquement
productSchema.pre('save', function(next) {
  if (this.isModified('name') && !this.slug) {
    const slugify = (text) => {
      return text.toString().toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');
    };
    this.slug = slugify(this.name) + '-' + Date.now();
  }
  next();
});

// Virtual pour prix effectif
productSchema.virtual('effectivePrice').get(function() {
  if (this.pricing.isOnSale && this.pricing.salePrice) {
    const now = new Date();
    const isInSalePeriod = (!this.pricing.saleStartDate || now >= this.pricing.saleStartDate) &&
                           (!this.pricing.saleEndDate || now <= this.pricing.saleEndDate);
    return isInSalePeriod ? this.pricing.salePrice : this.pricing.basePrice;
  }
  return this.pricing.basePrice;
});

// Virtual pour stock disponible
productSchema.virtual('isInStock').get(function() {
  return this.inventory.quantity > 0;
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;