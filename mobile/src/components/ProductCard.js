import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import theme from '../theme';

const ProductCard = ({
  product,
  onPress,
  onAddToCart,
  onFavorite,
  showAddToCart = true,
  showFavorite = true,
  style,
  ...props
}) => {
  const formatPrice = (price) => {
    return `${price.toLocaleString()} FCFA`;
  };

  const renderImage = () => {
    if (product.images && product.images.length > 0) {
      return (
        <Image
          source={{ uri: product.images[0] }}
          style={styles.productImage}
          resizeMode="cover"
        />
      );
    }

    return (
      <View style={styles.placeholderImage}>
        <Ionicons
          name="image-outline"
          size={40}
          color={theme.colors.textLight}
        />
      </View>
    );
  };

  const renderRating = () => {
    if (!product.rating) return null;

    return (
      <View style={styles.ratingContainer}>
        <Ionicons
          name="star"
          size={16}
          color={theme.colors.warning}
        />
        <Text style={styles.ratingText}>
          {product.rating.toFixed(1)}
        </Text>
        {product.reviews && (
          <Text style={styles.reviewsText}>
            ({product.reviews})
          </Text>
        )}
      </View>
    );
  };

  const renderFavoriteButton = () => {
    if (!showFavorite) return null;

    return (
      <TouchableOpacity
        style={styles.favoriteButton}
        onPress={() => onFavorite && onFavorite(product)}
      >
        <Ionicons
          name={product.isFavorite ? 'heart' : 'heart-outline'}
          size={20}
          color={product.isFavorite ? theme.colors.error : theme.colors.textSecondary}
        />
      </TouchableOpacity>
    );
  };

  const renderAddToCartButton = () => {
    if (!showAddToCart) return null;

    return (
      <TouchableOpacity
        style={styles.addToCartButton}
        onPress={() => onAddToCart && onAddToCart(product)}
      >
        <Ionicons
          name="cart-outline"
          size={18}
          color={theme.colors.textWhite}
        />
      </TouchableOpacity>
    );
  };

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={() => onPress && onPress(product)}
      activeOpacity={0.8}
      {...props}
    >
      <View style={styles.imageContainer}>
        {renderImage()}
        {renderFavoriteButton()}
      </View>

      <View style={styles.content}>
        <Text style={styles.productName} numberOfLines={2}>
          {product.name}
        </Text>

        <Text style={styles.productDescription} numberOfLines={2}>
          {product.description}
        </Text>

        {renderRating()}

        <View style={styles.bottomRow}>
          <View style={styles.priceContainer}>
            <Text style={styles.price}>
              {formatPrice(product.price)}
            </Text>
            {product.oldPrice && (
              <Text style={styles.oldPrice}>
                {formatPrice(product.oldPrice)}
              </Text>
            )}
          </View>

          {renderAddToCartButton()}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.md,
    marginHorizontal: theme.spacing.sm,
    marginVertical: theme.spacing.xs,
    ...theme.shadows.base,
    overflow: 'hidden',
  },
  imageContainer: {
    position: 'relative',
    height: 150,
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.inputBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  favoriteButton: {
    position: 'absolute',
    top: theme.spacing.sm,
    right: theme.spacing.sm,
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.full,
    padding: theme.spacing.xs,
    ...theme.shadows.sm,
  },
  content: {
    padding: theme.spacing.md,
  },
  productName: {
    fontSize: theme.typography.fontSize.base,
    fontWeight: theme.typography.fontWeight.semibold,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  productDescription: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
    lineHeight: theme.typography.lineHeight.sm,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  ratingText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.text,
    marginLeft: theme.spacing.xs,
    fontWeight: theme.typography.fontWeight.medium,
  },
  reviewsText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textLight,
    marginLeft: theme.spacing.xs,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceContainer: {
    flex: 1,
  },
  price: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: theme.typography.fontWeight.bold,
    color: theme.colors.primary,
  },
  oldPrice: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textLight,
    textDecorationLine: 'line-through',
    marginLeft: theme.spacing.xs,
  },
  addToCartButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.full,
    padding: theme.spacing.sm,
    marginLeft: theme.spacing.sm,
  },
});

export default ProductCard;
