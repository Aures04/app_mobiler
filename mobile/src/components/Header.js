import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import theme from '../theme';

const Header = ({
  title,
  leftIcon,
  rightIcon,
  onLeftPress,
  onRightPress,
  showBackButton = false,
  onBackPress,
  backgroundColor = theme.colors.primary,
  textColor = theme.colors.textWhite,
  style,
  ...props
}) => {
  const getHeaderStyle = () => {
    return {
      backgroundColor,
      paddingTop: StatusBar.currentHeight || 0,
      ...style,
    };
  };

  const getTextStyle = () => {
    return {
      color: textColor,
      fontSize: theme.typography.fontSize.lg,
      fontWeight: theme.typography.fontWeight.semibold,
    };
  };

  const getIconColor = () => textColor;

  return (
    <View style={getHeaderStyle()} {...props}>
      <View style={styles.container}>
        <View style={styles.leftSection}>
          {showBackButton && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={onBackPress}
            >
              <Ionicons
                name="arrow-back"
                size={24}
                color={getIconColor()}
              />
            </TouchableOpacity>
          )}
          {leftIcon && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={onLeftPress}
            >
              <Ionicons
                name={leftIcon}
                size={24}
                color={getIconColor()}
              />
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.centerSection}>
          <Text style={getTextStyle()}>
            {title}
          </Text>
        </View>

        <View style={styles.rightSection}>
          {rightIcon && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={onRightPress}
            >
              <Ionicons
                name={rightIcon}
                size={24}
                color={getIconColor()}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    minHeight: 56,
  },
  leftSection: {
    flex: 1,
    alignItems: 'flex-start',
  },
  centerSection: {
    flex: 2,
    alignItems: 'center',
  },
  rightSection: {
    flex: 1,
    alignItems: 'flex-end',
  },
  iconButton: {
    padding: theme.spacing.xs,
    borderRadius: theme.borderRadius.sm,
  },
});

export default Header;
