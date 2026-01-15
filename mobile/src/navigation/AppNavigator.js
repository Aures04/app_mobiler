import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { loadUser } from '../redux/slices/authSlice';
import { useAuth } from '../hooks';

// Import screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import MarketplaceScreen from '../screens/marketplace/MarketplaceScreen';
import CartScreen from '../screens/cart/CartScreen';
import WalletScreen from '../screens/wallet/WalletScreen';
import OrdersScreen from '../screens/orders/OrdersScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';

// Import Tab Navigator
import TabNavigator from './TabNavigator';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    // Tenter de charger l'utilisateur au démarrage
    dispatch(loadUser());
  }, [dispatch]);

  // Écran de chargement pendant la vérification de l'authentification
  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F8F9FA' }}>
        <ActivityIndicator size="large" color="#FF6B35" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        {isAuthenticated ? (
          // Écrans pour les utilisateurs authentifiés
          <>
            <Stack.Screen name="Main" component={TabNavigator} />
            <Stack.Screen 
              name="Marketplace" 
              component={MarketplaceScreen}
              options={{ 
                title: 'Marketplace',
                animation: 'slide_from_right'
              }}
            />
            <Stack.Screen 
              name="Cart" 
              component={CartScreen}
              options={{ 
                title: 'Panier',
                animation: 'slide_from_right'
              }}
            />
            <Stack.Screen 
              name="Wallet" 
              component={WalletScreen}
              options={{ 
                title: 'Portefeuille',
                animation: 'slide_from_right'
              }}
            />
            <Stack.Screen 
              name="Orders" 
              component={OrdersScreen}
              options={{ 
                title: 'Mes Commandes',
                animation: 'slide_from_right'
              }}
            />
            <Stack.Screen 
              name="Profile" 
              component={ProfileScreen}
              options={{ 
                title: 'Profil',
                animation: 'slide_from_right'
              }}
            />
          </>
        ) : (
          // Écrans d'authentification
          <>
            <Stack.Screen 
              name="Login" 
              component={LoginScreen}
              options={{ 
                title: 'Connexion',
                animation: 'slide_from_right'
              }}
            />
            <Stack.Screen 
              name="Register" 
              component={RegisterScreen}
              options={{ 
                title: 'Inscription',
                animation: 'slide_from_right'
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
