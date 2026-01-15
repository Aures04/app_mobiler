import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Card, Loading } from '../../components';
import { useAuth } from '../../hooks';
import theme from '../../theme';

const ProfileScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { user, logout, loading } = useAuth();
  const [activeSection, setActiveSection] = useState('personal');

  const menuItems = [
    {
      id: 'personal',
      title: 'Informations personnelles',
      icon: 'person-outline',
      subtitle: 'Gérez vos informations',
    },
    {
      id: 'addresses',
      title: 'Adresses de livraison',
      icon: 'location-outline',
      subtitle: 'Gérez vos adresses',
    },
    {
      id: 'payment',
      title: 'Moyens de paiement',
      icon: 'card-outline',
      subtitle: 'Gérez vos cartes et Mobile Money',
    },
    {
      id: 'notifications',
      title: 'Notifications',
      icon: 'notifications-outline',
      subtitle: 'Préférences de notification',
    },
    {
      id: 'security',
      title: 'Sécurité',
      icon: 'shield-outline',
      subtitle: 'Mot de passe et sécurité',
    },
    {
      id: 'help',
      title: 'Aide et support',
      icon: 'help-circle-outline',
      subtitle: 'Centre d\'aide',
    },
    {
      id: 'about',
      title: 'À propos',
      icon: 'information-circle-outline',
      subtitle: 'Informations sur l\'application',
    },
  ];

  const handleLogout = () => {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        {
          text: 'Annuler',
          style: 'cancel',
        },
        {
          text: 'Se déconnecter',
          onPress: async () => {
            await logout();
            // Navigation sera gérée par le listener d'authentification
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleMenuItemPress = (item) => {
    setActiveSection(item.id);
    
    // Navigation vers les écrans correspondants
    switch (item.id) {
      case 'personal':
        navigation.navigate('PersonalInfo');
        break;
      case 'addresses':
        navigation.navigate('Addresses');
        break;
      case 'payment':
        navigation.navigate('PaymentMethods');
        break;
      case 'notifications':
        navigation.navigate('Notifications');
        break;
      case 'security':
        navigation.navigate('Security');
        break;
      case 'help':
        navigation.navigate('Help');
        break;
      case 'about':
        navigation.navigate('About');
        break;
      default:
        break;
    }
  };

  const renderProfileHeader = () => {
    return (
      <Card style={styles.profileCard}>
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            {user?.avatar ? (
              <Image
                source={{ uri: user.avatar }}
                style={styles.avatar}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons
                  name="person"
                  size={40}
                  color={theme.colors.textWhite}
                />
              </View>
            )}
            <TouchableOpacity style={styles.editAvatarButton}>
              <Ionicons
                name="camera-outline"
                size={20}
                color={theme.colors.textWhite}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.profileInfo}>
            <Text style={styles.userName}>
              {user?.firstName} {user?.lastName}
            </Text>
            <Text style={styles.userEmail}>
              {user?.email}
            </Text>
            <View style={styles.userRole}>
              <Text style={styles.roleText}>
                {user?.role === 'buyer' ? 'Acheteur' : user?.role === 'seller' ? 'Vendeur' : 'Administrateur'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.profileStats}>
          <TouchableOpacity style={styles.statItem}>
            <Text style={styles.statNumber}>
              {user?.stats?.orders || 0}
            </Text>
            <Text style={styles.statLabel}>
              Commandes
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.statItem}>
            <Text style={styles.statNumber}>
              {user?.stats?.reviews || 0}
            </Text>
            <Text style={styles.statLabel}>
              Avis
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.statItem}>
            <Text style={styles.statNumber}>
              {user?.stats?.favorites || 0}
            </Text>
            <Text style={styles.statLabel}>
              Favoris
            </Text>
          </TouchableOpacity>
        </View>
      </Card>
    );
  };

  const renderQuickActions = () => {
    if (user?.role === 'seller') {
      return (
        <Card style={styles.quickActionsCard}>
          <Text style={styles.sectionTitle}>Actions rapides</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => navigation.navigate('AddProduct')}
            >
              <Ionicons
                name="add-circle-outline"
                size={24}
                color={theme.colors.primary}
              />
              <Text style={styles.quickActionText}>
                Ajouter un produit
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.quickAction}
              onPress={() => navigation.navigate('SellerOrders')}
            >
              <Ionicons
                name="receipt-outline"
                size={24}
                color={theme.colors.primary}
              />
              <Text style={styles.quickActionText}>
                Mes ventes
              </Text>
            </TouchableOpacity>
          </View>
        </Card>
      );
    }
    return null;
  };

  const renderMenuItem = (item) => {
    const isActive = activeSection === item.id;
    
    return (
      <TouchableOpacity
        key={item.id}
        style={[
          styles.menuItem,
          isActive && styles.menuItemActive,
        ]}
        onPress={() => handleMenuItemPress(item)}
      >
        <View style={styles.menuItemLeft}>
          <View style={[styles.menuIcon, { backgroundColor: isActive ? theme.colors.primary + '20' : theme.colors.inputBackground }]}>
            <Ionicons
              name={item.icon}
              size={20}
              color={isActive ? theme.colors.primary : theme.colors.textSecondary}
            />
          </View>
          <View style={styles.menuItemContent}>
            <Text style={[styles.menuItemTitle, isActive && styles.menuItemTitleActive]}>
              {item.title}
            </Text>
            <Text style={styles.menuItemSubtitle}>
              {item.subtitle}
            </Text>
          </View>
        </View>
        
        <Ionicons
          name="chevron-forward"
          size={20}
          color={theme.colors.textLight}
        />
      </TouchableOpacity>
    );
  };

  const renderMenuSection = () => {
    return (
      <Card style={styles.menuCard}>
        <Text style={styles.sectionTitle}>Paramètres</Text>
        {menuItems.map(renderMenuItem)}
      </Card>
    );
  };

  const renderLogoutSection = () => {
    return (
      <Card style={styles.logoutCard}>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Ionicons
            name="log-out-outline"
            size={20}
            color={theme.colors.error}
          />
          <Text style={styles.logoutText}>
            Se déconnecter
          </Text>
        </TouchableOpacity>
      </Card>
    );
  };

  if (!user) {
    return <Loading text="Chargement du profil..." overlay={false} />;
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {renderProfileHeader()}
      {renderQuickActions()}
      {renderMenuSection()}
      {renderLogoutSection()}
      
      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Version 1.0.0
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  profileCard: {
    margin: theme.spacing.sm,
    padding: theme.spacing.lg,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: theme.spacing.md,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: theme.borderRadius.full,
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.full,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.card,
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  userEmail: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  userRole: {
    alignSelf: 'flex-start',
  },
  roleText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.medium,
    backgroundColor: theme.colors.primary + '20',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  profileStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  statLabel: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  quickActionsCard: {
    margin: theme.spacing.sm,
    padding: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  quickActions: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  quickAction: {
    flex: 1,
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.inputBackground,
    borderRadius: theme.borderRadius.md,
  },
  quickActionText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.text,
    fontWeight: theme.typography.fontWeight.medium,
    marginTop: theme.spacing.sm,
    textAlign: 'center',
  },
  menuCard: {
    margin: theme.spacing.sm,
    padding: theme.spacing.lg,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  menuItemActive: {
    backgroundColor: theme.colors.primary + '5',
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.sm,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  menuItemContent: {
    flex: 1,
  },
  menuItemTitle: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  menuItemTitleActive: {
    color: theme.colors.primary,
  },
  menuItemSubtitle: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  logoutCard: {
    margin: theme.spacing.sm,
    padding: theme.spacing.md,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.md,
  },
  logoutText: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.error,
    fontWeight: theme.typography.fontWeight.medium,
    marginLeft: theme.spacing.sm,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  footerText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textLight,
  },
});

export default ProfileScreen;
