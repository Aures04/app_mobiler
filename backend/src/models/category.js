const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    required: true,
    unique: true
  },
  description: String,
  
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    default: null
  },
  
  icon: String,
  image: String,
  
  level: {
    type: Number,
    default: 0
  },
  order: {
    type: Number,
    default: 0
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  metadata: {
    commission: Number,
    minInstallmentAmount: Number
  }
  
}, { timestamps: true });

// Index
categorySchema.index({ slug: 1 });
categorySchema.index({ parentId: 1 });
categorySchema.index({ level: 1, order: 1 });

const Category = mongoose.model('Category', categorySchema);

module.exports = Category;