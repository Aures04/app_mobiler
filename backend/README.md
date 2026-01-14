# Backend API - Marketplace

API REST complète pour marketplace avec wallet, paiement échelonné et escrow.

## 🚀 Installation
```bash
npm install
cp .env.example .env
# Configurer .env
npm run seed
npm run dev
```

## 📡 Endpoints Principaux

### Authentification
- `POST /api/auth/register` - Inscription
- `POST /api/auth/login` - Connexion
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/me` - Profil utilisateur

### Produits
- `GET /api/products` - Liste produits
- `GET /api/products/:id` - Détails produit
- `POST /api/products` - Créer produit (seller)

### Commandes
- `POST /api/orders` - Créer commande
- `GET /api/orders/my-orders` - Mes commandes
- `POST /api/orders/:id/pay` - Payer tranche
- `PUT /api/orders/:id/confirm-delivery` - Confirmer livraison

### Wallet
- `GET /api/wallet` - Mon wallet
- `POST /api/wallet/deposit` - Recharger
- `POST /api/wallet/withdraw` - Retirer
- `POST /api/wallet/transfer` - Transférer

## 🔧 Configuration

Voir `.env.example` pour toutes les variables disponibles.

**Variables essentielles :**
```env
MONGODB_URI=mongodb://localhost:27017/marketplace_app
JWT_SECRET=your_secret
PORT=5000
```

## 📦 Structure
```
backend/src/
├── config/          # Database, JWT
├── models/          # Mongoose models (11 fichiers)
├── controllers/     # Business logic (4 fichiers)
├── routes/          # API routes (4 fichiers)
├── services/        # Services métiers (5 fichiers)
├── adapters/        # Mobile Money adapters (4 fichiers)
├── middleware/      # Auth, validation
└── utils/           # Logger, seed
```

## 🧪 Tests
```bash
npm run seed    # Créer données de test
npm test        # Lancer tests (à implémenter)
```

## 📊 Base de Données

Voir la documentation complète dans le README principal.

**Collections :** users, wallets, products, orders, transactions, installments, escrows, categories, promotions, reviews, notifications

## 🔐 Sécurité

- JWT avec refresh tokens
- Bcrypt pour mots de passe
- Rate limiting
- CORS configuré
- Helmet.js
- Validation des données

## 📝 Logs

Les logs sont dans `/logs` :
- `error.log` - Erreurs uniquement
- `combined.log` - Tous les logs
```bash
tail -f logs/combined.log
```

## 🚀 Déploiement

### Heroku
```bash
heroku create marketplace-api
heroku addons:create mongolab:sandbox
git push heroku main
```

### VPS
```bash
# Installer PM2
npm install -g pm2
pm2 start src/server.js --name api
pm2 startup
pm2 save
```

## 📄 Licence

MIT