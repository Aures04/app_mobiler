# Application Mobile - Marketplace

Application React Native (Expo) pour marketplace avec wallet et paiement échelonné.

## 🚀 Installation
```bash
npm install
# Éditer app.json pour configurer apiUrl
npm start
```

## 📱 Configuration

### URL API

Éditer `app.json` :
```json
{
  "extra": {
    "apiUrl": "http://VOTRE_IP:5000/api"
  }
}
```

**Selon votre environnement :**
- **Émulateur Android** : `http://10.0.2.2:5000/api`
- **Appareil physique** : `http://192.168.x.x:5000/api`
- **iOS Simulator** : `http://localhost:5000/api`

Pour trouver votre IP :
```bash
# Windows
ipconfig

# Mac/Linux
ifconfig
```

## 📂 Structure
```
mobile/src/
├── navigation/      # React Navigation
├── screens/         # Écrans (15+ fichiers)
│   ├── Auth/
│   ├── Marketplace/
│   ├── Cart/
│   ├── Wallet/
│   ├── Orders/
│   └── Profile/
├── redux/           # State management
│   ├── store.js
│   └── slices/
└── services/
    └── apiClient.js # Configuration Axios
```

## 🎯 Fonctionnalités

- ✅ Authentification (login/register)
- ✅ Marketplace avec recherche
- ✅ Panier persistant
- ✅ Paiement échelonné (2, 3, 4 tranches)
- ✅ Wallet avec recharge Mobile Money
- ✅ Suivi commandes
- ✅ Profil utilisateur

## 🧪 Test
```bash
npm start           # Démarrer Expo
npm run android     # Lancer sur Android
npm run ios         # Lancer sur iOS (Mac only)
```

Scanner le QR code avec :
- **Android** : Expo Go
- **iOS** : Caméra native

## 🔑 Comptes de Test

- buyer1@test.com / password123 (100k FCFA dans wallet)
- seller1@test.com / password123
- admin@marketplace.com / admin123

## 📦 Build Production
```bash
# Installer EAS CLI
npm install -g eas-cli

# Build Android APK
eas build --platform android --profile preview

# Build iOS
eas build --platform ios --profile preview
```

## 🐛 Debug
```bash
# Voir logs
expo start
# Appuyer sur 'j' pour ouvrir Chrome DevTools

# Clear cache
expo start -c
```

## 🎨 Thème

Couleurs principales :
- Primary : `#007AFF`
- Success : `#34C759`
- Error : `#FF3B30`
- Warning : `#FF9500`

## 📄 Licence

MIT