require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/user');
const Wallet = require('../models/wallet');
const Category = require('../models/category');
const Product = require('../models/product');
const Promotion = require('../models/promotion');
const logger = require('./logger');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    logger.info('MongoDB connecté pour seeding');
  } catch (error) {
    logger.error('Erreur connexion MongoDB:', error);
    process.exit(1);
  }
};

const seedDatabase = async () => {
  try {
    // Nettoyer la base
    logger.info('🗑️  Nettoyage de la base de données...');
    await User.deleteMany({});
    await Wallet.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});
    await Promotion.deleteMany({});

    // 1. Créer utilisateurs
    logger.info('👥 Création des utilisateurs...');
    
    const admin = await User.create({
      email: 'admin@marketplace.com',
      phone: '+22997000001',
      password: 'admin123',
      profile: {
        firstName: 'Admin',
        lastName: 'System'
      },
      roles: ['admin', 'buyer', 'seller']
    });

    const buyers = [];
    for (let i = 1; i <= 5; i++) {
      const buyer = await User.create({
        email: `buyer${i}@test.com`,
        phone: `+2299700000${i + 1}`,
        password: 'password123',
        profile: {
          firstName: `Acheteur${i}`,
          lastName: `Test`
        },
        roles: ['buyer']
      });
      buyers.push(buyer);
    }

    const sellers = [];
    for (let i = 1; i <= 3; i++) {
      const seller = await User.create({
        email: `seller${i}@test.com`,
        phone: `+2299700001${i}`,
        password: 'password123',
        profile: {
          firstName: `Vendeur${i}`,
          lastName: `Test`
        },
        roles: ['seller', 'buyer'],
        sellerInfo: {
          businessName: `Boutique ${i}`,
          businessType: 'company',
          kycStatus: 'verified',
          rating: {
            average: 4 + Math.random(),
            count: Math.floor(Math.random() * 50)
          }
        }
      });
      sellers.push(seller);
    }

    // 2. Créer wallets pour tous
    logger.info('💰 Création des wallets...');
    const allUsers = [admin, ...buyers, ...sellers];
    
    for (const user of allUsers) {
      const wallet = await Wallet.create({
        userId: user._id,
        balance: {
          available: user.roles.includes('buyer') ? 100000 : 0, // 100k FCFA pour test
          pending: 0
        }
      });
      user.walletId = wallet._id;
      await user.save();
    }

    // 3. Créer catégories
    logger.info('📂 Création des catégories...');
    
    const categories = await Category.insertMany([
      { name: 'Électronique', slug: 'electronique', level: 0, order: 1 },
      { name: 'Mode', slug: 'mode', level: 0, order: 2 },
      { name: 'Alimentation', slug: 'alimentation', level: 0, order: 3 },
      { name: 'Maison & Jardin', slug: 'maison-jardin', level: 0, order: 4 },
      { name: 'Services', slug: 'services', level: 0, order: 5 }
    ]);

    // 4. Créer produits
    logger.info('📦 Création des produits...');
    
    const productsData = [
      {
        sellerId: sellers[0]._id,
        categoryId: categories[0]._id,
        name: 'Smartphone Samsung Galaxy A54',
        description: 'Smartphone 5G avec écran AMOLED 6.4", 128GB',
        shortDescription: 'Smartphone 5G performant',
        pricing: { basePrice: 250000 },
        inventory: { quantity: 15 },
        images: [{ url: 'https://via.placeholder.com/400', isPrimary: true }],
        tags: ['smartphone', 'samsung', '5g'],
        installmentOptions: {
          enabled: true,
          minAmount: 100000,
          maxInstallments: 4,
          plans: [
            { installments: 2, feePercentage: 0 },
            { installments: 3, feePercentage: 0 },
            { installments: 4, feePercentage: 2 }
          ]
        }
      },
      {
        sellerId: sellers[0]._id,
        categoryId: categories[0]._id,
        name: 'Ordinateur Portable HP 15"',
        description: 'PC portable i5, 8GB RAM, 256GB SSD',
        pricing: { basePrice: 350000 },
        inventory: { quantity: 8 },
        images: [{ url: 'https://via.placeholder.com/400', isPrimary: true }],
        tags: ['ordinateur', 'hp', 'laptop'],
        installmentOptions: { enabled: true, maxInstallments: 4 }
      },
      {
        sellerId: sellers[1]._id,
        categoryId: categories[1]._id,
        name: 'T-shirt Adidas Original',
        description: 'T-shirt homme 100% coton',
        pricing: { basePrice: 15000 },
        inventory: { quantity: 50 },
        images: [{ url: 'https://via.placeholder.com/400', isPrimary: true }],
        tags: ['vetement', 'tshirt', 'adidas'],
        installmentOptions: { enabled: false }
      },
      {
        sellerId: sellers[1]._id,
        categoryId: categories[1]._id,
        name: 'Chaussures Nike Air Max',
        description: 'Baskets sport confortables',
        pricing: { basePrice: 45000 },
        inventory: { quantity: 20 },
        images: [{ url: 'https://via.placeholder.com/400', isPrimary: true }],
        tags: ['chaussures', 'nike', 'sport'],
        installmentOptions: { enabled: true, maxInstallments: 3 }
      },
      {
        sellerId: sellers[2]._id,
        categoryId: categories[2]._id,
        name: 'Sac de Riz 50kg',
        description: 'Riz de qualité supérieure',
        pricing: { basePrice: 25000 },
        inventory: { quantity: 100 },
        images: [{ url: 'https://via.placeholder.com/400', isPrimary: true }],
        tags: ['alimentation', 'riz'],
installmentOptions: { enabled: true, maxInstallments: 2 }
}
];
await Product.insertMany(productsData);

// 5. Créer promotions
logger.info('🎁 Création des promotions...');

const now = new Date();
const endDate = new Date();
endDate.setDate(endDate.getDate() + 30);

await Promotion.insertMany([
  {
    code: 'WELCOME10',
    name: 'Bienvenue - 10% de réduction',
    description: 'Réduction de 10% pour les nouveaux utilisateurs',
    type: 'percentage',
    value: 10,
    maxDiscount: 20000,
    conditions: {
      minOrderAmount: 50000,
      maxUsesPerUser: 1,
      newUsersOnly: true
    },
    startDate: now,
    endDate: endDate,
    isActive: true
  },
  {
    code: 'PROMO5000',
    name: 'Réduction 5000 FCFA',
    description: 'Réduction fixe de 5000 FCFA',
    type: 'fixed_amount',
    value: 5000,
    conditions: {
      minOrderAmount: 100000,
      maxUsesPerUser: 3,
      maxUsesTotal: 100
    },
    startDate: now,
    endDate: endDate,
    isActive: true
  }
]);

logger.info('✅ Base de données seedée avec succès!');
logger.info('📊 Résumé:');
logger.info(`   - ${allUsers.length} utilisateurs créés`);
logger.info(`   - ${categories.length} catégories créées`);
logger.info(`   - ${productsData.length} produits créés`);
logger.info(`   - 2 promotions créées`);
logger.info('');
logger.info('🔑 Identifiants de test:');
logger.info('   Admin: admin@marketplace.com / admin123');
logger.info('   Acheteur: buyer1@test.com / password123');
logger.info('   Vendeur: seller1@test.com / password123');

process.exit(0);
} catch (error) {
logger.error('❌ Erreur lors du seeding:', error);
process.exit(1);
}
};
// Exécuter
connectDB().then(() => seedDatabase());
module.exports = seedDatabase;
