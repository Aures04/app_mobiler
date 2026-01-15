import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { ProductCard, Loading, Card } from '../../components';
import { setProducts, setLoading, setError } from '../../redux/slices/productsSlice';
import { productService } from '../../services';
import theme from '../../theme';

const MarketplaceScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { items: products, loading, error } = useSelector((state) => state.products);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [refreshing, setRefreshing] = useState(false);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');

  const categories = ['Tous', 'Électronique', 'Mode & Vêtements', 'Maison & Jardin', 'Sports & Loisirs', 'Livres & Médias', 'Automobile', 'Santé & Beauté', 'Alimentation', 'Services', 'Autres'];

  const loadProducts = async (params = {}) => {
    try {
      dispatch(setLoading(true));
      const response = await productService.getAllProducts({
        search: searchQuery,
        category: selectedCategory !== 'Tous' ? selectedCategory : undefined,
        sortBy,
        sortOrder,
        ...params,
      });
      
      dispatch(setProducts(response.data.products));
      dispatch(setError(null));
    } catch (err) {
      dispatch(setError(err.message || 'Erreur de chargement des produits'));
    } finally {
      dispatch(setLoading(false));
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [searchQuery, selectedCategory, sortBy, sortOrder]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadProducts();
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const handleCategorySelect = (category) => {
    setSelectedCategory(category);
  };

  const handleProductPress = (product) => {
    navigation.navigate('ProductDetail', { productId: product._id });
  };

  const handleAddToCart = (product) => {
    // sera implémenté avec le hook useCart
    console.log('Add to cart:', product.name);
  };

  const handleFavorite = (product) => {
    // sera implémenté plus tard
    console.log('Toggle favorite:', product.name);
  };

  const renderCategoryItem = ({ item }) => {
    const isSelected = selectedCategory === item;
    return (
      <TouchableOpacity
        style={[
          styles.categoryItem,
          isSelected && styles.categoryItemActive,
        ]}
        onPress={() => handleCategorySelect(item)}
      >
        <Text style={[
          styles.categoryText,
          isSelected && styles.categoryTextActive,
        ]}>
          {item}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderSortButton = () => {
    return (
      <TouchableOpacity
        style={styles.sortButton}
        onPress={() => {
          // Toggle sort order
          setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
        }}
      >
        <Ionicons
          name={sortOrder === 'desc' ? 'arrow-down' : 'arrow-up'}
          size={20}
          color={theme.colors.primary}
        />
        <Text style={styles.sortText}>
          {sortOrder === 'desc' ? 'Plus récents' : 'Plus anciens'}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => {
    return (
      <View>
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons
            name="search-outline"
            size={20}
            color={theme.colors.textSecondary}
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher des produits..."
            value={searchQuery}
            onChangeText={handleSearch}
            placeholderTextColor={theme.colors.textLight}
          />
        </View>

        {/* Categories */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesContainer}
          contentContainerStyle={styles.categoriesContent}
        >
          <FlatList
            data={categories}
            renderItem={renderCategoryItem}
            keyExtractor={(item) => item}
            horizontal
            showsHorizontalScrollIndicator={false}
          />
        </ScrollView>

        {/* Sort Button */}
        <View style={styles.headerRow}>
          <Text style={styles.resultsText}>
            {products.length} produit{products.length > 1 ? 's' : ''}
          </Text>
          {renderSortButton()}
        </View>
      </View>
    );
  };

  const renderProductItem = ({ item }) => {
    return (
      <ProductCard
        product={item}
        onPress={handleProductPress}
        onAddToCart={handleAddToCart}
        onFavorite={handleFavorite}
        style={styles.productCard}
      />
    );
  };

  const renderEmptyState = () => {
    return (
      <View style={styles.emptyState}>
        <Ionicons
          name="search-outline"
          size={64}
          color={theme.colors.textLight}
        />
        <Text style={styles.emptyStateTitle}>
          Aucun produit trouvé
        </Text>
        <Text style={styles.emptyStateText}>
          Essayez de modifier votre recherche ou vos filtres
        </Text>
      </View>
    );
  };

  if (loading && products.length === 0) {
    return <Loading text="Chargement des produits..." overlay={false} />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={products}
        renderItem={renderProductItem}
        keyExtractor={(item) => item._id}
        numColumns={2}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[theme.colors.primary]}
          />
        }
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
      />

      {error && (
        <Card style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={handleRefresh}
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
  },
  row: {
    justifyContent: 'space-between',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.inputBackground,
    borderRadius: theme.borderRadius.md,
    marginHorizontal: theme.spacing.sm,
    marginVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
  },
  searchIcon: {
    marginRight: theme.spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.text,
    paddingVertical: theme.spacing.sm,
  },
  categoriesContainer: {
    maxHeight: 50,
  },
  categoriesContent: {
    paddingHorizontal: theme.spacing.sm,
  },
  categoryItem: {
    backgroundColor: theme.colors.inputBackground,
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    marginRight: theme.spacing.sm,
  },
  categoryItemActive: {
    backgroundColor: theme.colors.primary,
  },
  categoryText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.fontWeight.medium,
  },
  categoryTextActive: {
    color: theme.colors.textWhite,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  resultsText: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.textSecondary,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.inputBackground,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
  },
  sortText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.primary,
    marginLeft: theme.spacing.xs,
  },
  productCard: {
    flex: 1,
    margin: theme.spacing.xs,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing['4xl'],
  },
  emptyStateTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginTop: theme.spacing.md,
  },
  emptyStateText: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: theme.spacing.sm,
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

export default MarketplaceScreen;
