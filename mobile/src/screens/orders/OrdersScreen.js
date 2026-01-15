import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Card, Loading } from '../../components';
import { getMyOrders, clearError } from '../../redux/slices/ordersSlice';
import { ORDER_STATUS } from '../../constants';
import theme from '../../theme';

const OrdersScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const {
    orders,
    loading,
    error,
    pagination,
  } = useSelector((state) => state.orders);

  const [selectedStatus, setSelectedStatus] = useState('Tous');
  const [refreshing, setRefreshing] = useState(false);

  const statusFilters = ['Tous', 'En attente', 'Confirmée', 'En cours', 'Livrée', 'Annulée'];

  const statusMap = {
    'Tous': null,
    'En attente': 'pending',
    'Confirmée': 'confirmed',
    'En cours': 'processing',
    'Livrée': 'delivered',
    'Annulée': 'cancelled',
  };

  useEffect(() => {
    loadOrders();
  }, [selectedStatus]);

  const loadOrders = async () => {
    try {
      const status = statusMap[selectedStatus];
      await dispatch(getMyOrders({ status })).unwrap();
    } catch (err) {
      // Erreur gérée par Redux
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadOrders().finally(() => setRefreshing(false));
  };

  const handleOrderPress = (order) => {
    navigation.navigate('OrderDetail', { orderId: order._id });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: theme.colors.warning,
      confirmed: theme.colors.info,
      processing: theme.colors.primary,
      shipped: theme.colors.secondary,
      delivered: theme.colors.success,
      cancelled: theme.colors.error,
      refunded: theme.colors.textSecondary,
    };
    return colors[status] || theme.colors.textSecondary;
  };

  const getStatusText = (status) => {
    const statusTexts = {
      pending: 'En attente',
      confirmed: 'Confirmée',
      processing: 'En cours',
      shipped: 'Expédiée',
      delivered: 'Livrée',
      cancelled: 'Annulée',
      refunded: 'Remboursée',
    };
    return statusTexts[status] || status;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatPrice = (price) => {
    return `${price.toLocaleString()} FCFA`;
  };

  const renderStatusFilter = ({ item }) => {
    const isSelected = selectedStatus === item;
    return (
      <TouchableOpacity
        style={[
          styles.filterItem,
          isSelected && styles.filterItemActive,
        ]}
        onPress={() => setSelectedStatus(item)}
      >
        <Text style={[
          styles.filterText,
          isSelected && styles.filterTextActive,
        ]}>
          {item}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderOrderItem = ({ item }) => {
    const hasMultipleItems = item.items.length > 1;
    const firstItem = item.items[0];
    
    return (
      <TouchableOpacity
        style={styles.orderItem}
        onPress={() => handleOrderPress(item)}
        activeOpacity={0.8}
      >
        <View style={styles.orderHeader}>
          <View style={styles.orderInfo}>
            <Text style={styles.orderNumber}>
              Commande #{item._id.slice(-8)}
            </Text>
            <Text style={styles.orderDate}>
              {formatDate(item.createdAt)}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {getStatusText(item.status)}
            </Text>
          </View>
        </View>

        <View style={styles.orderContent}>
          <View style={styles.itemsInfo}>
            {hasMultipleItems ? (
              <View style={styles.multipleItems}>
                <View style={styles.itemImages}>
                  {item.items.slice(0, 3).map((orderItem, index) => (
                    <View key={orderItem.product._id} style={[styles.itemImage, { marginLeft: index > 0 ? -8 : 0 }]}>
                      {orderItem.product.images && orderItem.product.images.length > 0 ? (
                        <Image
                          source={{ uri: orderItem.product.images[0] }}
                          style={styles.productThumb}
                          resizeMode="cover"
                        />
                      ) : (
                        <View style={[styles.productThumb, styles.placeholderThumb]}>
                          <Ionicons
                            name="image-outline"
                            size={16}
                            color={theme.colors.textLight}
                          />
                        </View>
                      )}
                    </View>
                  ))}
                  {item.items.length > 3 && (
                    <View style={[styles.itemImage, { marginLeft: -8 }]}>
                      <View style={[styles.productThumb, styles.moreItemsThumb]}>
                        <Text style={styles.moreItemsText}>
                          +{item.items.length - 3}
                        </Text>
                      </View>
                    </View>
                  )}
                </View>
                <Text style={styles.multipleItemsText}>
                  {item.items.length} article{item.items.length > 1 ? 's' : ''}
                </Text>
              </View>
            ) : (
              <View style={styles.singleItem}>
                {firstItem.product.images && firstItem.product.images.length > 0 ? (
                  <Image
                    source={{ uri: firstItem.product.images[0] }}
                    style={styles.productThumb}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={[styles.productThumb, styles.placeholderThumb]}>
                    <Ionicons
                      name="image-outline"
                      size={20}
                      color={theme.colors.textLight}
                    />
                  </View>
                )}
                <View style={styles.itemDetails}>
                  <Text style={styles.itemName} numberOfLines={1}>
                    {firstItem.product.name}
                  </Text>
                  <Text style={styles.itemQuantity}>
                    Quantité: {firstItem.quantity}
                  </Text>
                </View>
              </View>
            )}
          </View>

          <View style={styles.orderTotal}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalAmount}>
              {formatPrice(item.totalAmount)}
            </Text>
          </View>
        </View>

        {item.status === 'delivered' && !item.deliveryConfirmed && (
          <View style={styles.deliveryAction}>
            <Button
              title="Confirmer la livraison"
              onPress={() => {
                // sera implémenté avec le hook useOrders
                console.log('Confirm delivery:', item._id);
              }}
              size="small"
              style={styles.confirmButton}
            />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => {
    return (
      <View style={styles.emptyState}>
        <Ionicons
          name="receipt-outline"
          size={64}
          color={theme.colors.textLight}
        />
        <Text style={styles.emptyStateTitle}>
          Aucune commande
        </Text>
        <Text style={styles.emptyStateText}>
          {selectedStatus === 'Tous' 
            ? 'Vous n\'avez pas encore de commande'
            : `Aucune commande ${selectedStatus.toLowerCase()}`
          }
        </Text>
        {selectedStatus === 'Tous' && (
          <Button
            title="Explorer les produits"
            onPress={() => navigation.navigate('Marketplace')}
            style={styles.exploreButton}
          />
        )}
      </View>
    );
  };

  if (loading && orders.length === 0) {
    return <Loading text="Chargement des commandes..." overlay={false} />;
  }

  return (
    <View style={styles.container}>
      {/* Status Filters */}
      <View style={styles.filtersContainer}>
        <FlatList
          data={statusFilters}
          renderItem={renderStatusFilter}
          keyExtractor={(item) => item}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContent}
        />
      </View>

      {/* Orders List */}
      <FlatList
        data={orders}
        renderItem={renderOrderItem}
        keyExtractor={(item) => item._id}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
          />
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {error && (
        <Card style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => {
              dispatch(clearError());
              loadOrders();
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
  filtersContainer: {
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  filtersContent: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  filterItem: {
    backgroundColor: theme.colors.inputBackground,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    marginRight: theme.spacing.sm,
  },
  filterItemActive: {
    backgroundColor: theme.colors.primary,
  },
  filterText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  filterTextActive: {
    color: theme.colors.textWhite,
  },
  listContent: {
    padding: theme.spacing.sm,
  },
  orderItem: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    ...theme.shadows.base,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  orderInfo: {
    flex: 1,
  },
  orderNumber: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  orderDate: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
  statusText: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: theme.typography.fontWeight.medium,
  },
  orderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemsInfo: {
    flex: 1,
  },
  multipleItems: {
    alignItems: 'flex-start',
  },
  itemImages: {
    flexDirection: 'row',
    marginBottom: theme.spacing.xs,
  },
  itemImage: {
    width: 40,
    height: 40,
  },
  productThumb: {
    width: '100%',
    height: '100%',
    borderRadius: theme.borderRadius.sm,
    backgroundColor: theme.colors.inputBackground,
  },
  placeholderThumb: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreItemsThumb: {
    backgroundColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreItemsText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  multipleItemsText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  singleItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemDetails: {
    marginLeft: theme.spacing.md,
    flex: 1,
  },
  itemName: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  itemQuantity: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  orderTotal: {
    alignItems: 'flex-end',
  },
  totalLabel: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  totalAmount: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primary,
  },
  deliveryAction: {
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  confirmButton: {
    alignSelf: 'flex-start',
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

export default OrdersScreen;
