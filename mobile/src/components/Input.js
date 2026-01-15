import React, { useState } from 'react';
import {
  TextInput,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInputProps,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import theme from '../theme';

const Input = ({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  secureTextEntry,
  style,
  inputStyle,
  containerStyle,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(!secureTextEntry);

  const getInputStyle = () => {
    const baseStyle = {
      borderWidth: 1,
      borderRadius: theme.borderRadius.md,
      paddingHorizontal: theme.spacing.md,
      paddingVertical: theme.spacing.md,
      fontSize: theme.typography.fontSize.base,
      color: theme.colors.text,
      backgroundColor: theme.colors.inputBackground,
    };

    const focusStyle = {
      borderColor: isFocused ? theme.colors.inputBorderFocus : theme.colors.inputBorder,
    };

    const errorStyle = {
      borderColor: error ? theme.colors.error : focusStyle.borderColor,
    };

    const iconStyle = {
      paddingLeft: leftIcon ? theme.spacing['2xl'] : theme.spacing.md,
      paddingRight: rightIcon || secureTextEntry ? theme.spacing['2xl'] : theme.spacing.md,
    };

    return {
      ...baseStyle,
      ...focusStyle,
      ...errorStyle,
      ...iconStyle,
      ...inputStyle,
    };
  };

  const getContainerStyle = () => {
    return {
      marginBottom: theme.spacing.md,
      ...containerStyle,
    };
  };

  const renderLeftIcon = () => {
    if (!leftIcon) return null;

    return (
      <View style={styles.leftIcon}>
        <Ionicons
          name={leftIcon}
          size={20}
          color={error ? theme.colors.error : theme.colors.textSecondary}
        />
      </View>
    );
  };

  const renderRightIcon = () => {
    if (secureTextEntry) {
      return (
        <TouchableOpacity
          style={styles.rightIcon}
          onPress={() => setIsPasswordVisible(!isPasswordVisible)}
        >
          <Ionicons
            name={isPasswordVisible ? 'eye-off' : 'eye'}
            size={20}
            color={theme.colors.textSecondary}
          />
        </TouchableOpacity>
      );
    }

    if (rightIcon) {
      return (
        <View style={styles.rightIcon}>
          <Ionicons
            name={rightIcon}
            size={20}
            color={theme.colors.textSecondary}
          />
        </View>
      );
    }

    return null;
  };

  return (
    <View style={getContainerStyle()}>
      {label && (
        <Text style={styles.label}>
          {label}
        </Text>
      )}
      
      <View style={styles.inputContainer}>
        {renderLeftIcon()}
        
        <TextInput
          style={getInputStyle()}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          placeholderTextColor={theme.colors.textLight}
          {...props}
        />
        
        {renderRightIcon()}
      </View>
      
      {error && (
        <Text style={styles.errorText}>
          {error}
        </Text>
      )}
      
      {helperText && !error && (
        <Text style={styles.helperText}>
          {helperText}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  inputContainer: {
    position: 'relative',
  },
  leftIcon: {
    position: 'absolute',
    left: theme.spacing.md,
    top: '50%',
    transform: [{ translateY: -10 }],
    zIndex: 1,
  },
  rightIcon: {
    position: 'absolute',
    right: theme.spacing.md,
    top: '50%',
    transform: [{ translateY: -10 }],
    zIndex: 1,
  },
  label: {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: theme.typography.fontWeight.medium,
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  errorText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.error,
    marginTop: theme.spacing.xs,
  },
  helperText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
});

export default Input;
