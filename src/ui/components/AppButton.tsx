import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../theme';
import { AppText } from './AppText';

interface Props {
  label: string;
  onPress(): void;
  loading?: boolean;
  disabled?: boolean;
  /** primary: acción principal amarilla; outline: secundaria con borde (Figma). */
  variant?: 'primary' | 'outline';
}

export function AppButton({
  label,
  onPress,
  loading,
  disabled,
  variant = 'primary',
}: Props) {
  const { colors, radius, spacing } = useTheme();
  const inactive = disabled || loading;
  const outline = variant === 'outline';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: outline ? colors.surface : colors.primary,
          borderColor: outline ? colors.border : colors.primary,
          borderRadius: radius.md,
          paddingHorizontal: spacing.lg,
        },
        pressed && styles.pressed,
        inactive && styles.inactive,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={colors.onPrimary} />
      ) : (
        <AppText style={[styles.label, { color: colors.onPrimary }]}>
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
    borderWidth: 1,
  },
  pressed: { opacity: 0.85 },
  inactive: { opacity: 0.55 },
  label: { fontWeight: '600' },
});
