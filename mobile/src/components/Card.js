import React from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import theme from '../theme';

const Card = ({
  children,
  style,
  elevation = 'base',
  padding = 'md',
  margin = 'none',
  borderRadius = 'md',
  ...props
}) => {
  const getCardStyle = () => {
    const baseStyle = {
      backgroundColor: theme.colors.card,
      borderRadius: theme.borderRadius[borderRadius],
    };

    const paddingStyle = {
      none: {},
      xs: { padding: theme.spacing.xs },
      sm: { padding: theme.spacing.sm },
      md: { padding: theme.spacing.md },
      lg: { padding: theme.spacing.lg },
      xl: { padding: theme.spacing.xl },
      '2xl': { padding: theme.spacing['2xl'] },
    };

    const marginStyle = {
      none: {},
      xs: { margin: theme.spacing.xs },
      sm: { margin: theme.spacing.sm },
      md: { margin: theme.spacing.md },
      lg: { margin: theme.spacing.lg },
      xl: { margin: theme.spacing.xl },
      '2xl': { margin: theme.spacing['2xl'] },
    };

    return {
      ...baseStyle,
      ...paddingStyle[padding],
      ...marginStyle[margin],
      ...theme.shadows[elevation],
      ...style,
    };
  };

  return (
    <View style={getCardStyle()} {...props}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  // Styles supplémentaires si nécessaire
});

export default Card;
