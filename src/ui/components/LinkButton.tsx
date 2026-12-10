import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../theme';
import { AppText } from './AppText';

interface Props {
  label: string;
  onPress(): void;
  disabled?: boolean;
}

/** Acción secundaria con apariencia de enlace. */
export function LinkButton({ label, onPress, disabled }: Props) {
  const { colors, spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[{ paddingVertical: spacing.sm }, disabled && styles.inactive]}
    >
      <AppText style={[styles.label, { color: colors.primary }]}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  inactive: { opacity: 0.5 },
  label: { fontWeight: '600', textAlign: 'center' },
});
