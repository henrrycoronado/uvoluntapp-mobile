import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../theme';
import { fonts } from '../tokens';
import { AppText } from './AppText';

interface Props {
  label: string;
  onPress(): void;
  loading?: boolean;
  disabled?: boolean;
  /** primary: acción principal amarilla; outline: secundaria blanca con borde (Figma). */
  variant?: 'primary' | 'outline';
  /** compact: botón del ancho de su texto, como "Explorar actividades" en el inicio. */
  compact?: boolean;
}

export function AppButton({
  label,
  onPress,
  loading,
  disabled,
  variant = 'primary',
  compact,
}: Props) {
  const { colors, radius } = useTheme();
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
        compact && styles.compact,
        {
          backgroundColor: outline ? colors.surface : colors.primary,
          borderColor: outline ? colors.border : colors.primary,
          borderRadius: radius.md,
        },
        pressed && styles.pressed,
        inactive && styles.inactive,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={outline ? colors.text : colors.onPrimary} />
      ) : (
        <AppText
          style={[
            styles.label,
            { color: outline ? colors.text : colors.onPrimary },
          ]}
        >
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
    paddingHorizontal: 24,
    borderWidth: 1,
  },
  compact: { alignSelf: 'flex-start', minHeight: 46 },
  pressed: { opacity: 0.85 },
  inactive: { opacity: 0.55 },
  label: { fontFamily: fonts.displayMedium, fontSize: 15 },
});
