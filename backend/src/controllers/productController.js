const Product = require('../models/product');
const Category = require('../models/category');
const logger = require('../utils/logger');

/**
 * @desc    Obtenir tous les produits (marketplace)
 * @route   GET /api/products
 * @access  Public
 */
const getAllProducts = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 20, 
      category, 
      minPrice, 
      maxPrice, 
      search,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    // Construire la query
    const query = { isActive: true };

    if (category) {
      query.categoryId = category;
    }

    if (minPrice || maxPrice) {
      query['pricing.basePrice'] = {};
      if (minPrice) query['pricing.basePrice'].$gte = Number(minPrice);
      if (maxPrice) query['pricing.basePrice'].$lte = Number(maxPrice);
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    // Tri
    const sortOptions = {};
    sortOptions[sortBy] = order === 'asc' ? 1 : -1;

    const products = await Product.find(query)
      .populate('categoryId', 'name slug')
      .populate('sellerId', 'profile.firstName profile.lastName sellerInfo.rating')
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Product.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        products,
        totalPages: Math.ceil(count / limit),
        currentPage: parseInt(page),
        total: count
      }
    });

  } catch (error) {
    logger.error('Erreur getAllProducts:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des produits.',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir un produit par ID
 * @route   GET /api/products/:id
 * @access  Public
 */
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate('categoryId')
      .populate('sellerId', 'profile.firstName profile.lastName sellerInfo.rating sellerInfo.businessName');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit introuvable.'
      });
    }

    // Incrémenter les vues
    product.stats.views += 1;
    await product.save();

    res.status(200).json({
      success: true,
      data: { product }
    });

  } catch (error) {
    logger.error('Erreur getProductById:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du produit.',
      error: error.message
    });
  }
};

/**
 * @desc    Créer un nouveau produit (vendeur)
 * @route   POST /api/products
 * @access  Private (seller)
 */
const createProduct = async (req, res) => {
  try {
    const productData = {
      ...req.body,
      sellerId: req.user._id
    };

    const product = await Product.create(productData);

    logger.info(`Nouveau produit créé: ${product.name} par ${req.user.email}`);

    res.status(201).json({
      success: true,
      message: 'Produit créé avec succès.',
      data: { product }
    });

  } catch (error) {
    logger.error('Erreur createProduct:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du produit.',
      error: error.message
    });
  }
};

/**
 * @desc    Mettre à jour un produit
 * @route   PUT /api/products/:id
 * @access  Private (seller - owner only)
 */
const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit introuvable.'
      });
    }

    // Vérifier que c'est le vendeur du produit
    if (product.sellerId.toString() !== req.user._id.toString() && !req.user.roles.includes('admin')) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé à modifier ce produit.'
      });
    }

    // Mettre à jour
    Object.assign(product, req.body);
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Produit mis à jour avec succès.',
      data: { product }
    });

  } catch (error) {
    logger.error('Erreur updateProduct:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du produit.',
      error: error.message
    });
  }
};

/**
 * @desc    Supprimer un produit (soft delete)
 * @route   DELETE /api/products/:id
 * @access  Private (seller - owner only)
 */
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit introuvable.'
      });
    }

    // Vérifier que c'est le vendeur du produit
    if (product.sellerId.toString() !== req.user._id.toString() && !req.user.roles.includes('admin')) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé à supprimer ce produit.'
      });
    }

    // Soft delete (désactiver)
    product.isActive = false;
    await product.save();

    res.status(200).json({
      success: true,
      message: 'Produit supprimé avec succès.'
    });

  } catch (error) {
    logger.error('Erreur deleteProduct:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du produit.',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir les produits d'un vendeur
 * @route   GET /api/products/seller/:sellerId
 * @access  Public
 */
const getSellerProducts = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const products = await Product.find({ 
      sellerId: req.params.sellerId,
      isActive: true 
    })
      .populate('categoryId', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Product.countDocuments({ 
      sellerId: req.params.sellerId,
      isActive: true 
    });

    res.status(200).json({
      success: true,
      data: {
        products,
        totalPages: Math.ceil(count / limit),
        currentPage: parseInt(page),
        total: count
      }
    });

  } catch (error) {
    logger.error('Erreur getSellerProducts:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des produits du vendeur.',
      error: error.message
    });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getSellerProducts
};