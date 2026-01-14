const Order = require('../models/order');
const Product = require('../models/product');
const Wallet = require('../models/wallet');
const orderService = require('../services/orderService');
const escrowService = require('../services/escrowService');
const installmentService = require('../services/installmentService');
const logger = require('../utils/logger');

/**
 * @desc    Créer une commande
 * @route   POST /api/orders
 * @access  Private (buyer)
 */
const createOrder = async (req, res) => {
  try {
    const { 
      items, 
      shippingAddress, 
      paymentMethod,
      installmentPlan 
    } = req.body;

    // Validation basique
    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Panier vide.'
      });
    }

    // Vérifier les produits et calculer le total
    let subtotal = 0;
    let sellerId = null;
    const orderItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Produit ${item.productId} introuvable.`
        });
      }

      if (!product.isActive) {
        return res.status(400).json({
          success: false,
          message: `Produit ${product.name} non disponible.`
        });
      }

      if (product.inventory.trackInventory && product.inventory.quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Stock insuffisant pour ${product.name}.`
        });
      }

      // Pour simplifier, on suppose une commande = un vendeur
      if (!sellerId) {
        sellerId = product.sellerId;
      } else if (sellerId.toString() !== product.sellerId.toString()) {
        return res.status(400).json({
          success: false,
          message: 'Impossible de commander des produits de vendeurs différents dans une seule commande.'
        });
      }

      const itemTotal = product.pricing.basePrice * item.quantity;
      subtotal += itemTotal;

      orderItems.push({
        productId: product._id,
        name: product.name,
        quantity: item.quantity,
        unitPrice: product.pricing.basePrice,
        totalPrice: itemTotal,
        image: product.images[0]?.url || ''
      });
    }

    // Frais de livraison (simplifié)
    const shippingFee = 1000; // 1000 FCFA fixe
    const total = subtotal + shippingFee;

    // Créer la commande
    const order = await Order.create({
      buyerId: req.user._id,
      sellerId,
      items: orderItems,
      pricing: {
        subtotal,
        shippingFee,
        tax: 0,
        discount: 0,
        total
      },
      payment: {
        method: paymentMethod,
        status: 'pending'
      },
      shipping: {
        address: shippingAddress
      },
      status: 'pending_payment'
    });

    // Créer l'escrow
    const escrow = await escrowService.createEscrow(order._id, req.user._id, sellerId, total);
    order.escrowId = escrow._id;

    // Si paiement échelonné
    if (installmentPlan && installmentPlan.enabled) {
      const installments = await installmentService.createInstallmentPlan(
        order._id,
        req.user._id,
        total,
        installmentPlan.totalInstallments || 3
      );

      order.payment.installmentPlan = {
        enabled: true,
        totalInstallments: installments.length,
        paidInstallments: 0,
        installmentIds: installments.map(i => i._id)
      };
    }

    await order.save();
    order.addTimelineEvent('pending_payment', 'Commande créée');
    await order.save();

    logger.info(`Commande créée: ${order.orderNumber} par ${req.user.email}`);

    res.status(201).json({
      success: true,
      message: 'Commande créée avec succès.',
      data: { order }
    });

  } catch (error) {
    logger.error('Erreur createOrder:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de la commande.',
      error: error.message
    });
  }
};

/**
 * @desc    Payer une commande ou une tranche
 * @route   POST /api/orders/:id/pay
 * @access  Private (buyer)
 */
const payOrder = async (req, res) => {
  try {
    const { paymentSource, installmentNumber } = req.body;
    // paymentSource: 'wallet' ou 'mobile_money'

    const order = await Order.findById(req.params.id).populate('escrowId');

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Commande introuvable.'
      });
    }

    if (order.buyerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé.'
      });
    }

    // Appeler le service de paiement
    const result = await orderService.processPayment(
      order,
      req.user._id,
      paymentSource,
      installmentNumber
    );

    res.status(200).json({
      success: true,
      message: result.message,
      data: result.data
    });

  } catch (error) {
    logger.error('Erreur payOrder:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors du paiement.',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir mes commandes
 * @route   GET /api/orders/my-orders
 * @access  Private
 */
const getMyOrders = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;

    const query = { buyerId: req.user._id };
    if (status) query.status = status;

    const orders = await Order.find(query)
      .populate('sellerId', 'profile.firstName profile.lastName sellerInfo.businessName')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Order.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        orders,
        totalPages: Math.ceil(count / limit),
        currentPage: parseInt(page),
        total: count
      }
    });

  } catch (error) {
    logger.error('Erreur getMyOrders:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des commandes.',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir les commandes reçues (vendeur)
 * @route   GET /api/orders/seller-orders
 * @access  Private (seller)
 */
const getSellerOrders = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;

    const query = { sellerId: req.user._id };
    if (status) query.status = status;

    const orders = await Order.find(query)
      .populate('buyerId', 'profile.firstName profile.lastName phone')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Order.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        orders,
        totalPages: Math.ceil(count / limit),
        currentPage: parseInt(page),
        total: count
      }
    });

  } catch (error) {
    logger.error('Erreur getSellerOrders:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des commandes.',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir une commande par ID
 * @route   GET /api/orders/:id
 * @access  Private
 */
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('buyerId', 'profile.firstName profile.lastName phone email')
      .populate('sellerId', 'profile.firstName profile.lastName sellerInfo.businessName phone')
      .populate('escrowId')
      .populate({
        path: 'payment.installmentPlan.installmentIds',
        model: 'Installment'
      });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Commande introuvable.'
      });
    }

    // Vérifier autorisation
    const isAuthorized = 
      order.buyerId._id.toString() === req.user._id.toString() ||
      order.sellerId._id.toString() === req.user._id.toString() ||
      req.user.roles.includes('admin');

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé à voir cette commande.'
      });
    }

    res.status(200).json({
      success: true,
      data: { order }
    });

  } catch (error) {
    logger.error('Erreur getOrderById:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de la commande.',
      error: error.message
    });
  }
};

/**
 * @desc    Confirmer la livraison (acheteur)
 * @route   PUT /api/orders/:id/confirm-delivery
 * @access  Private (buyer)
 */
const confirmDelivery = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Commande introuvable.'
      });
    }

    if (order.buyerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé.'
      });
    }

    if (order.status !== 'delivered') {
      return res.status(400).json({
        success: false,
        message: 'La commande n\'est pas encore livrée.'
      });
    }

    // Débloquer l'escrow et transférer au vendeur
    await escrowService.releaseEscrow(order.escrowId, order.sellerId);

    order.addTimelineEvent('completed', 'Livraison confirmée par l\'acheteur');
    order.completedAt = new Date();
    await order.save();

    logger.info(`Livraison confirmée pour commande ${order.orderNumber}`);

    res.status(200).json({
      success: true,
      message: 'Livraison confirmée. Fonds transférés au vendeur.',
      data: { order }
    });

  } catch (error) {
    logger.error('Erreur confirmDelivery:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la confirmation de livraison.',
      error: error.message
    });
  }
};

/**
 * @desc    Mettre à jour le statut de la commande (vendeur/admin)
 * @route   PUT /api/orders/:id/status
 * @access  Private (seller/admin)
 */
const updateOrderStatus = async (req, res) => {
  try {
    const { status, note } = req.body;

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Commande introuvable.'
      });
    }

    // Vérifier autorisation
    const isAuthorized = 
      order.sellerId.toString() === req.user._id.toString() ||
      req.user.roles.includes('admin');

    if (!isAuthorized) {
      return res.status(403).json({
        success: false,
        message: 'Non autorisé.'
      });
    }

    order.addTimelineEvent(status, note || '');
    await order.save();

    logger.info(`Statut commande ${order.orderNumber} mis à jour: ${status}`);

    res.status(200).json({
      success: true,
      message: 'Statut mis à jour avec succès.',
      data: { order }
    });

  } catch (error) {
    logger.error('Erreur updateOrderStatus:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du statut.',
      error: error.message
    });
  }
};

module.exports = {
  createOrder,
  payOrder,
  getMyOrders,
  getSellerOrders,
  getOrderById,
  confirmDelivery,
  updateOrderStatus
};