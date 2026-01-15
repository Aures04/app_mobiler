# 📱 Instructions de Lancement - Application Marketplace Mobile

## 🚀 Prérequis

### Logiciels requis
- **Node.js** (version 16 ou supérieure)
- **npm** ou **yarn**
- **Expo Go** (application mobile) ou **Expo CLI**

### Installation des prérequis
```bash
# Installer Node.js depuis https://nodejs.org/
# Vérifier l'installation
node --version
npm --version

# Installer Expo CLI globalement
npm install -g expo-cli
```

## 📦 Installation du Projet

### 1. Cloner ou extraire le projet
```bash
# Si vous avez le ZIP, extrayez-le dans un dossier
# Sinon, clonez le dépôt (si disponible)
```

### 2. Installation des dépendances
```bash
# Naviguer vers le dossier mobile
cd marketplace-app/mobile

# Installer les dépendances
npm install
```

### 3. Configuration de l'API
Assurez-vous que le backend est démarré sur `http://localhost:5000`

La configuration de l'API se trouve dans `mobile/app.json` :
```json
"extra": {
  "apiUrl": "http://localhost:5000/api"
}
```

## 🎯 Lancement de l'Application

### Option 1: Avec Expo Go (Recommandé pour tester)

1. **Démarrer le serveur de développement**
```bash
cd marketplace-app/mobile
npm start
```

2. **Scanner le QR code**
   - Ouvrez l'application **Expo Go** sur votre smartphone
   - Scannez le QR code affiché dans le terminal
   - L'application se chargera automatiquement

### Option 2: Avec Émulateur

#### Pour Android
```bash
# Démarrer l'émulateur Android
npm run android
```

#### Pour iOS (macOS uniquement)
```bash
# Démarrer le simulateur iOS
npm run ios
```

### Option 3: Version Web
```bash
# Lancer la version web
npm run web
```

## 🔧 Configuration du Backend

### 1. Démarrer le backend
```bash
# Naviguer vers le dossier backend
cd marketplace-app/backend

# Installer les dépendances
npm install

# Démarrer le serveur
npm start
```

### 2. Base de données
Assurez-vous que **MongoDB** est installé et en cours d'exécution sur votre machine.

## 📱 Comptes de Test

### Compte Acheteur
- **Email**: `buyer@test.com`
- **Mot de passe**: `password123`

### Compte Vendeur
- **Email**: `seller@test.com`
- **Mot de passe**: `password123`

### Compte Administrateur
- **Email**: `admin@test.com`
- **Mot de passe**: `password123`

## 🎨 Fonctionnalités Disponibles

### ✅ Écrans Implémentés
1. **Authentification**
   - Connexion
   - Inscription (Acheteur/Vendeur)

2. **Marketplace**
   - Liste des produits
   - Recherche et filtrage
   - Détails des produits

3. **Panier**
   - Ajout/suppression d'articles
   - Gestion des quantités
   - Résumé de commande

4. **Portefeuille**
   - Solde disponible
   - Historique des transactions
   - Dépôt/retrait Mobile Money

5. **Commandes**
   - Liste des commandes
   - Suivi des statuts
   - Confirmation de livraison

6. **Profil**
   - Informations personnelles
   - Paramètres
   - Statistiques

### 💳 Paiements Mobile Money
- **Moov Money**
- **MTN Mobile Money**
- **Celtis Cash**
- **Orange Money**

## 🛠️ Résolution des Problèmes

### Problèmes Communs

#### 1. "Metro Bundler ne démarre pas"
```bash
# Nettoyer le cache
npm start -- --reset-cache

# Ou supprimer le dossier .expo
rm -rf .expo
npm start
```

#### 2. "Erreur de connexion à l'API"
- Vérifiez que le backend est bien démarré sur `http://localhost:5000`
- Vérifiez la configuration dans `app.json`
- Assurez-vous qu'aucun firewall ne bloque la connexion

#### 3. "Problèmes de dépendances"
```bash
# Réinstaller les dépendances
rm -rf node_modules package-lock.json
npm install

# Ou utiliser la commande Expo pour corriger les versions
npx expo install --fix
```

#### 4. "L'application ne se charge pas sur Expo Go"
- Assurez-vous que votre téléphone et votre ordinateur sont sur le même réseau WiFi
- Redémarrez le serveur de développement
- Mettez à jour l'application Expo Go

## 📊 Architecture Technique

### Frontend (React Native)
- **React Native** avec **Expo SDK 49**
- **Redux Toolkit** pour la gestion d'état
- **React Navigation** pour la navigation
- **Axios** pour les appels API
- **AsyncStorage** pour le stockage local

### Backend (Node.js)
- **Node.js** avec **Express**
- **MongoDB** avec **Mongoose**
- **JWT** pour l'authentification
- **Multer** pour l'upload de fichiers

## 🎯 Étapes Suivantes

1. **Tester toutes les fonctionnalités**
2. **Personnaliser le design**
3. **Ajouter des fonctionnalités supplémentaires**
4. **Déployer en production**

## 📞 Support

Pour toute question ou problème technique :
- Vérifiez les logs dans le terminal
- Consultez la documentation du code
- Testez avec les comptes de test fournis

---

**🎉 Félicitations !** Votre application marketplace est maintenant prête à être utilisée.
