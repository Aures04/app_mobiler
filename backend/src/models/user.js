const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email requis'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email invalide']
  },
  phone: {
    type: String,
    required: [true, 'Téléphone requis'],
    unique: true,
    match: [/^\+229[0-9]{8}$/, 'Format téléphone invalide (+229XXXXXXXX)']
  },
  password: {
    type: String,
    required: [true, 'Mot de passe requis'],
    minlength: [6, 'Minimum 6 caractères'],
    select: false
  },
  
  profile: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    avatar: { type: String, default: '' },
    dateOfBirth: Date,
    gender: { type: String, enum: ['male', 'female', 'other'] },
    address: {
      street: String,
      city: String,
      region: String,
      country: { type: String, default: 'BJ' },
      postalCode: String,
      coordinates: {
        lat: Number,
        lng: Number
      }
    }
  },
  
  roles: {
    type: [String],
    enum: ['buyer', 'seller', 'restaurant_owner', 'admin'],
    default: ['buyer']
  },
  
  sellerInfo: {
    businessName: String,
    businessType: { 
      type: String, 
      enum: ['individual', 'company'] 
    },
    registrationNumber: String,
    taxId: String,
    bankAccount: {
      accountNumber: String,
      bankName: String,
      accountHolder: String
    },
    kycStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending'
    },
    kycDocuments: [{
      type: { type: String },
      url: String,
      uploadedAt: { type: Date, default: Date.now }
    }],
    rating: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0 }
    },
    totalSales: { type: Number, default: 0 },
    commission: { type: Number, default: 5 }
  },
  
  walletId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Wallet'
  },
  
  trustScore: {
    type: Number,
    default: 50,
    min: 0,
    max: 100
  },
  
  isBlocked: { type: Boolean, default: false },
  blockedReason: String,
  blockedAt: Date,
  
  notificationPreferences: {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
    marketing: { type: Boolean, default: false }
  },
  
  loyaltyPoints: { type: Number, default: 0 },
  membershipTier: {
    type: String,
    enum: ['bronze', 'silver', 'gold', 'platinum'],
    default: 'bronze'
  },
  
  lastLogin: Date,
  deviceTokens: [String],
  
  refreshToken: String,
  
}, { timestamps: true });

// Index
userSchema.index({ email: 1 });
userSchema.index({ phone: 1 });
userSchema.index({ roles: 1 });
userSchema.index({ 'sellerInfo.kycStatus': 1 });
userSchema.index({ trustScore: -1 });

// Hash password avant sauvegarde
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Méthode pour comparer les mots de passe
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Méthode pour exclure les champs sensibles
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.refreshToken;
  return user;
};

// Virtual pour nom complet
userSchema.virtual('fullName').get(function() {
  return `${this.profile.firstName} ${this.profile.lastName}`;
});

const User = mongoose.model('User', userSchema);

module.exports = User;