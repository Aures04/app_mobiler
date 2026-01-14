require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/database');
const logger = require('./utils/logger');
const cron = require('node-cron');
const installmentService = require('./services/installmentService');

const PORT = process.env.PORT || 5000;

// Connecter à MongoDB
connectDB();

// Démarrer le serveur
const server = app.listen(PORT, () => {
  logger.info(`🚀 Serveur démarré sur le port ${PORT}`);
  logger.info(`📍 Environnement: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`🌐 URL: http://localhost:${PORT}`);
});

// Cron jobs (si activés)
if (process.env.ENABLE_CRON_JOBS === 'true') {
  // Vérifier les tranches en retard tous les jours à 9h
  cron.schedule('0 9 * * *', async () => {
    logger.info('🔄 Cron: Vérification des tranches en retard...');
    try {
      await installmentService.checkOverdueInstallments();
    } catch (error) {
      logger.error('Erreur cron checkOverdueInstallments:', error);
    }
  });

  logger.info('⏰ Cron jobs activés');
}

// Gestion propre de l'arrêt
process.on('SIGTERM', () => {
  logger.info('SIGTERM reçu. Arrêt du serveur...');
  server.close(() => {
    logger.info('Serveur arrêté proprement');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT reçu. Arrêt du serveur...');
  server.close(() => {
    logger.info('Serveur arrêté proprement');
    process.exit(0);
  });
});

// Gestion des erreurs non capturées
process.on('unhandledRejection', (err) => {
  logger.error('❌ Unhandled Rejection:', err);
  server.close(() => process.exit(1));
});

process.on('uncaughtException', (err) => {
  logger.error('❌ Uncaught Exception:', err);
  server.close(() => process.exit(1));
});

module.exports = server;