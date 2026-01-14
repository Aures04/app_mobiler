const User = require('../models/user');
const Wallet = require('../models/wallet');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../config/jwt');
const logger = require('../utils/logger');

/**
 * @desc    Inscription utilisateur
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res) => {
  try {
    const { email, phone, password, firstName, lastName, roles } = req.body;

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email ou téléphone déjà utilisé.'
      });
    }

    // Créer l'utilisateur
    const user = await User.create({
      email,
      phone,
      password,
      profile: { firstName, lastName },
      roles: roles || ['buyer']
    });

    // Créer le wallet
    const wallet = await Wallet.create({
      userId: user._id
    });

    // Lier le wallet à l'utilisateur
    user.walletId = wallet._id;
    await user.save();

    // Générer les tokens
    const accessToken = generateAccessToken(user._id, user.roles);
    const refreshToken = generateRefreshToken(user._id);

    // Stocker le refresh token
    user.refreshToken = refreshToken;
    await user.save();

    logger.info(`Nouvel utilisateur inscrit: ${user.email}`);

    res.status(201).json({
      success: true,
      message: 'Inscription réussie.',
      data: {
        user: {
          id: user._id,
          email: user.email,
          phone: user.phone,
          fullName: user.fullName,
          roles: user.roles,
          walletId: wallet._id
        },
        accessToken,
        refreshToken
      }
    });

  } catch (error) {
    logger.error('Erreur inscription:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'inscription.',
      error: error.message
    });
  }
};

/**
 * @desc    Connexion utilisateur
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Vérifier si l'utilisateur existe (avec le mot de passe)
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect.'
      });
    }

    // Vérifier le mot de passe
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect.'
      });
    }

    // Vérifier si le compte est bloqué
    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'Compte bloqué. Raison: ' + (user.blockedReason || 'Non spécifié')
      });
    }

    // Générer les tokens
    const accessToken = generateAccessToken(user._id, user.roles);
    const refreshToken = generateRefreshToken(user._id);

    // Stocker le refresh token et mettre à jour lastLogin
    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save();

    logger.info(`Connexion utilisateur: ${user.email}`);

    res.status(200).json({
      success: true,
      message: 'Connexion réussie.',
      data: {
        user: {
          id: user._id,
          email: user.email,
          phone: user.phone,
          fullName: user.fullName,
          roles: user.roles,
          walletId: user.walletId,
          avatar: user.profile.avatar
        },
        accessToken,
        refreshToken
      }
    });

  } catch (error) {
    logger.error('Erreur connexion:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la connexion.',
      error: error.message
    });
  }
};

/**
 * @desc    Rafraîchir le token d'accès
 * @route   POST /api/auth/refresh
 * @access  Public
 */
const refreshAccessToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token manquant.'
      });
    }

    // Vérifier le refresh token
    const decoded = verifyRefreshToken(refreshToken);

    // Récupérer l'utilisateur
    const user = await User.findById(decoded.userId);
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token invalide.'
      });
    }

    // Générer un nouveau access token
    const newAccessToken = generateAccessToken(user._id, user.roles);

    res.status(200).json({
      success: true,
      data: {
        accessToken: newAccessToken
      }
    });

  } catch (error) {
    logger.error('Erreur refresh token:', error);
    res.status(401).json({
      success: false,
      message: 'Refresh token invalide ou expiré.',
      error: error.message
    });
  }
};

/**
 * @desc    Déconnexion utilisateur
 * @route   POST /api/auth/logout
 * @access  Private
 */
const logout = async (req, res) => {
  try {
    // Supprimer le refresh token
    req.user.refreshToken = null;
    await req.user.save();

    res.status(200).json({
      success: true,
      message: 'Déconnexion réussie.'
    });

  } catch (error) {
    logger.error('Erreur déconnexion:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la déconnexion.',
      error: error.message
    });
  }
};

/**
 * @desc    Obtenir le profil de l'utilisateur connecté
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('walletId');

    res.status(200).json({
      success: true,
      data: { user }
    });

  } catch (error) {
    logger.error('Erreur getMe:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du profil.',
      error: error.message
    });
  }
};

module.exports = {
  register,
  login,
  refreshAccessToken,
  logout,
  getMe
};