import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Card, Loading } from '../../components';
import { getCart, clearError } from '../../redux/slices/cartSlice';
import theme from '../../theme';

const CartScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const {
    items,
    totalAmount,
    totalItems,
    loading,
    error,
  } = useSelector((state) => state.cart);

  useEffect(() => {
    dispatch(getCart());
  }, [dispatch]);

  const formatPrice = (price) => {
    return `${price.toLocaleString()} FCFA`;
  };

  const handleUpdateQuantity = (productId, newQuantity) => {
    if (newQuantity === 0) {
      handleRemoveItem(productId);
    } else {
      // sera implémenté avec le hook useCart
      console.log('Update quantity:', productId, newQuantity);
    }
  };

  const handleRemoveItem = (productId) => {
    Alert.alert(
      'Supprimer du panier',
      'Êtes-vous sûr de vouloir supprimer cet article ?',
      [
        {
          text: 'Annuler',
          style: 'cancel',
        },
        {
          text: 'Supprimer',
          onPress: () => {
            // sera implémenté avec le hook useCart
            console.log('Remove item:', productId);
          },
          style: 'destructive',
        },
      ]
    );
  };

  const handleCheckout = () => {
    navigation.navigate('Checkout');
  };

  const renderCartItem = ({ item }) => {
    return (
      <Card style={styles.cartItem}>
        <View style={styles.itemInfo}>
          <View style={styles.itemImage}>
            {item.product.images && item.product.images.length > 0 ? (
              <Image
                source={{ uri: item.product.images[0] }}
                style={styles.productImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.placeholderImage}>
                <Ionicons
                  name="image-outline"
                  size={30}
                  color={theme.colors.textLight}
                />
              </View>
            )}
          </View>

          <View style={styles.itemDetails}>
            <Text style={styles.itemName} numberOfLines={2}>
              {item.product.name}
            </Text>
            <Text style={styles.itemPrice}>
              {formatPrice(item.product.price)}
            </Text>
            {item.product.oldPrice && (
              <Text style={styles.oldPrice}>
                {formatPrice(item.product.oldPrice)}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.quantityControls}>
          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => handleUpdateQuantity(item.product._id, item.quantity - 1)}
          >
            <Ionicons
              name="remove-outline"
              size={20}
              color={theme.colors.primary}
            />
          </TouchableOpacity>

          <Text style={styles.quantityText}>
            {item.quantity}
          </Text>

          <TouchableOpacity
            style={styles.quantityButton}
            onPress={() => handleUpdateQuantity(item.product._id, item.quantity + 1)}
          >
            <Ionicons
              name="add-outline"
              size={20}
              color={theme.colors.primary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => handleRemoveItem(item.product._id)}
          >
            <Ionicons
              name="trash-outline"
              size={20}
              color={theme.colors.error}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.itemTotal}>
          <Text style={styles.totalLabel}>Total:</Text>
          <Text style={styles.totalPrice}>
            {formatPrice(item.product.price * item.quantity)}
          </Text>
        </View>
      </Card>
    );
  };

  const renderEmptyState = () => {
    return (
      <View style={styles.emptyState}>
        <Ionicons
          name="cart-outline"
          size={80}
          color={theme.colors.textLight}
        />
        <Text style={styles.emptyStateTitle}>
          Votre panier est vide
        </Text>
        <Text style={styles.emptyStateText}>
          Découvrez nos produits et ajoutez-les à votre panier
        </Text>
        <Button
          title="Explorer les produits"
          onPress={() => navigation.navigate('Marketplace')}
          style={styles.exploreButton}
        />
      </View>
    );
  };

  const renderSummary = () => {
    return (
      <Card style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>
            Sous-total ({totalItems} article{totalItems > 1 ? 's' : ''})
          </Text>
          <Text style={styles.summaryValue}>
            {formatPrice(totalAmount)}
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Livraison</Text>
          <Text style={styles.summaryValue}>
            Calculé à l'étape suivante
          </Text>
        </View>

        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>
            {formatPrice(totalAmount)}
          </Text>
        </View>

        <Button
          title="Passer la commande"
          onPress={handleCheckout}
          fullWidth
          style={styles.checkoutButton}
        />
      </Card>
    );
  };

  if (loading && items.length === 0) {
    return <Loading text="Chargement du panier..." overlay={false} />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        renderItem={renderCartItem}
        keyExtractor={(item) => item.product._id}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {items.length > 0 && renderSummary()}

      {error && (
        <Card style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => {
              dispatch(clearError());
              dispatch(getCart());
            }}
          >
            <Text style={styles.retryText}>Réessayer</Text>
          </TouchableOpacity>
        </Card>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  listContent: {
    padding: theme.spacing.sm,
    paddingBottom: theme.spacing.xl,
  },
  cartItem: {
    marginBottom: theme.spacing.sm,
    padding: theme.spacing.md,
  },
  itemInfo: {
    flexDirection: 'row',
    marginBottom: theme.spacing.md,
  },
  itemImage: {
    width: 80,
    height: 80,
    marginRight: theme.spacing.md,
  },
  productImage: {
    width: '100%',
    height: '100%',
    borderRadius: theme.borderRadius.sm,
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.inputBackground,
    borderRadius: theme.borderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  itemPrice: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primary,
  },
  oldPrice: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textLight,
    textDecorationLine: 'line-through',
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  quantityButton: {
    backgroundColor: theme.colors.inputBackground,
    borderRadius: theme.borderRadius.sm,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantityText: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    minWidth: 30,
    textAlign: 'center',
  },
  removeButton: {
    backgroundColor: theme.colors.errorLight,
    borderRadius: theme.borderRadius.sm,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  totalLabel: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
  },
  totalPrice: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primary,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing['4xl'],
  },
  emptyStateTitle: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginTop: theme.spacing.md,
  },
  emptyStateText: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  exploreButton: {
    marginTop: theme.spacing.lg,
  },
  summaryCard: {
    margin: theme.spacing.sm,
    padding: theme.spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  summaryLabel: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.textSecondary,
  },
  summaryValue: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
  },
  totalRow: {
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    marginBottom: theme.spacing.lg,
  },
  totalLabel: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.text,
  },
  totalValue: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primary,
  },
  checkoutButton: {
    marginTop: theme.spacing.md,
  },
  errorCard: {
    margin: theme.spacing.sm,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.errorLight,
  },
  errorText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.error,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: theme.spacing.sm,
    alignSelf: 'center',
  },
  retryText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.primary,
    fontWeight: theme.typography.fontWeight.medium,
  },
});

export default CartScreen;
