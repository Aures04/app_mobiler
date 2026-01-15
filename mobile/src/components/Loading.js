import React from 'react';
import {
  View,
  ActivityIndicator,
  Text,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import theme from '../theme';

const Loading = ({
  size = 'large',
  color = theme.colors.primary,
  text,
  overlay = false,
  style,
  ...props
}) => {
  const getContainerStyle = () => {
    const baseStyle = {
      alignItems: 'center',
      justifyContent: 'center',
    };

    const overlayStyle = overlay ? {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: theme.colors.overlay,
      zIndex: theme.zIndex.overlay,
    } : {};

    return {
      ...baseStyle,
      ...overlayStyle,
      ...style,
    };
  };

  return (
    <View style={getContainerStyle()} {...props}>
      <ActivityIndicator size={size} color={color} />
      {text && (
        <Text style={styles.text}>
          {text}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  text: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
});

export default Loading;
