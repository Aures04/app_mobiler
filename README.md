# 🛒 Marketplace - Application Complète

Application marketplace avec wallet intégré, paiement échelonné et système escrow.

## 📋 Contenu du Projet

Ce projet comprend :
- ✅ **Backend API** (Node.js/Express/MongoDB)
- ✅ **Application Mobile** (React Native/Expo)
- ✅ **Documentation complète**

## 🚀 Installation Rapide

### Prérequis
- Node.js 18+
- MongoDB (local ou Atlas)
- Expo CLI (`npm install -g expo-cli`)

### Backend
```bash
cd backend
npm install
cp .env.example .env
# Éditer .env avec vos configurations
npm run seed
npm run dev
```

### Mobile
```bash
cd mobile
npm install
# Éditer app.json pour configurer l'URL API
npm start
```

## 📖 Documentation

- **QUICKSTART.md** - Guide de démarrage en 10 minutes
- **API_DOCUMENTATION.md** - Documentation API complète
- **backend/README.md** - Documentation backend détaillée
- **mobile/README.md** - Documentation mobile

## 🔑 Comptes de Test

Après avoir exécuté `npm run seed` dans le backend :

- **Admin** : admin@marketplace.com / admin123
- **Acheteur** : buyer1@test.com / password123
- **Vendeur** : seller1@test.com / password123

Tous les acheteurs ont **100,000 FCFA** dans leur wallet pour tester.

## 🎯 Fonctionnalités

### Backend
- Authentification JWT avec refresh tokens
- Gestion multi-rôles (buyer/seller/admin)
- Wallet numérique avec transactions
- Paiement Mobile Money (Moov, MTN, Celtis)
- Paiement échelonné (2, 3, 4 tranches)
- Système Escrow sécurisé
- Commission marketplace automatique
- API RESTful complète

### Mobile
- Interface utilisateur moderne
- Navigation intuitive (Stack + Bottom Tabs)
- Marketplace avec recherche
- Panier persistant
- Checkout avec paiement échelonné
- Wallet avec recharge Mobile Money
- Suivi des commandes en temps réel
- Profil utilisateur

## 🏗️ Architecture
```
marketplace-app/
├── backend/           # API Node.js/Express
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── adapters/
│   │   └── utils/
│   └── package.json
│
├── mobile/            # App React Native
│   ├── src/
│   │   ├── navigation/
│   │   ├── screens/
│   │   ├── redux/
│   │   └── services/
│   └── package.json
│
├── README.md
├── QUICKSTART.md
└── API_DOCUMENTATION.md
```

## 🛠️ Technologies

**Backend**
- Node.js 18+
- Express.js
- MongoDB (Mongoose)
- JWT
- Bcrypt
- Winston (logging)
- Axios

**Mobile**
- React Native (Expo SDK 50)
- Redux Toolkit
- React Navigation
- Axios
- AsyncStorage
- Date-fns

**Paiement**
- Moov Money (sandbox)
- MTN Mobile Money (sandbox)
- Celtis Cash (sandbox)

## 📱 Test de l'Application

1. Lancer le backend : `cd backend && npm run dev`
2. Lancer l'app mobile : `cd mobile && npm start`
3. Scanner le QR code avec Expo Go
4. Se connecter avec buyer1@test.com / password123
5. Explorer la marketplace
6. Ajouter un produit au panier
7. Passer commande avec paiement échelonné
8. Payer les tranches depuis le détail de commande

## 🔐 Sécurité

- Hashage des mots de passe avec bcrypt
- Tokens JWT signés
- Rate limiting sur les API
- Validation des données entrantes
- Protection CORS
- Helmet.js pour sécurité headers
- Transactions MongoDB ACID pour l'escrow

## 📊 Base de Données

**Collections principales :**
- users (utilisateurs)
- wallets (portefeuilles)
- products (produits)
- orders (commandes)
- transactions (historique)
- installments (tranches de paiement)
- escrows (comptes de garantie)
- categories (catégories)
- promotions (codes promo)

## 🚀 Déploiement

### Backend
- **Heroku** : `git push heroku main`
- **VPS** : Nginx + PM2
- **MongoDB Atlas** pour la base de données

### Mobile
- **Expo EAS Build** pour générer APK/IPA
- Distribution via Expo ou stores

Voir la documentation complète dans chaque dossier.

## 🐛 Troubleshooting

**Backend ne démarre pas**
- Vérifier que MongoDB tourne : `mongosh`
- Vérifier le fichier .env

**Mobile ne se connecte pas**
- Vérifier l'URL dans app.json
- Vérifier que backend tourne sur le port 5000
- Appareil et PC sur même WiFi

**Erreur "Network request failed"**
- Sur émulateur Android : utiliser `http://10.0.2.2:5000/api`
- Sur appareil physique : utiliser l'IP locale

## 📄 Licence

MIT License - Libre d'utilisation

## 🤝 Support

Pour toute question ou problème :
- Consulter la documentation dans chaque dossier
- Vérifier les logs : `backend/logs/combined.log`
- Issues GitHub (si applicable)

---

**Développé avec ❤️ - Prêt pour production**