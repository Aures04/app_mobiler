import React from 'react';
import { 
  TouchableOpacity, 
  Text, 
  StyleSheet, 
  ActivityIndicator, 
  ViewStyle,
  TextStyle,
} from 'react-native';
import theme from '../theme';

const Button = ({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  textStyle,
  icon,
  iconPosition = 'left',
  ...props
}) => {
  const getButtonStyle = (): ViewStyle => {
    const baseStyle = {
      borderRadius: theme.borderRadius.md,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: iconPosition === 'right' ? 'row-reverse' : 'row',
    };

    const variantStyle = {
      primary: {
        backgroundColor: theme.colors.primary,
        borderWidth: 0,
      },
      secondary: {
        backgroundColor: theme.colors.secondary,
        borderWidth: 0,
      },
      outline: {
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderColor: theme.colors.primary,
      },
      ghost: {
        backgroundColor: 'transparent',
        borderWidth: 0,
      },
      danger: {
        backgroundColor: theme.colors.error,
        borderWidth: 0,
      },
      success: {
        backgroundColor: theme.colors.success,
        borderWidth: 0,
      },
    };

    const sizeStyle = {
      small: {
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: theme.spacing.sm,
        minHeight: 36,
      },
      medium: {
        paddingHorizontal: theme.spacing.xl,
        paddingVertical: theme.spacing.md,
        minHeight: 48,
      },
      large: {
        paddingHorizontal: theme.spacing['2xl'],
        paddingVertical: theme.spacing.lg,
        minHeight: 56,
      },
    };

    return {
      ...baseStyle,
      ...variantStyle[variant],
      ...sizeStyle[size],
      ...(fullWidth && { width: '100%' }),
      ...(disabled && { opacity: 0.5 }),
      ...style,
    };
  };

  const getTextStyle = (): TextStyle => {
    const baseStyle = {
      fontSize: theme.typography.fontSize.base,
      fontWeight: theme.typography.fontWeight.medium,
    };

    const variantStyle = {
      primary: {
        color: theme.colors.textWhite,
      },
      secondary: {
        color: theme.colors.textWhite,
      },
      outline: {
        color: theme.colors.primary,
      },
      ghost: {
        color: theme.colors.primary,
      },
      danger: {
        color: theme.colors.textWhite,
      },
      success: {
        color: theme.colors.textWhite,
      },
    };

    return {
      ...baseStyle,
      ...variantStyle[variant],
      ...textStyle,
    };
  };

  const renderIcon = () => {
    if (!icon) return null;
    
    return (
      <View style={{ marginHorizontal: theme.spacing.xs }}>
        {icon}
      </View>
    );
  };

  return (
    <TouchableOpacity
      style={getButtonStyle()}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      {...props}
    >
      {loading ? (
        <ActivityIndicator 
          color={variant === 'outline' || variant === 'ghost' ? theme.colors.primary : theme.colors.textWhite}
          size="small"
        />
      ) : (
        <>
          {iconPosition === 'left' && renderIcon()}
          <Text style={getTextStyle()}>
            {title}
          </Text>
          {iconPosition === 'right' && renderIcon()}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // Styles supplémentaires si nécessaire
});

export default Button;
