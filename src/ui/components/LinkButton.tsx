import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../theme';
import { fonts } from '../tokens';
import { AppText } from './AppText';

interface Props {
  label: string;
  onPress(): void;
  disabled?: boolean;
  /** Flecha del Figma: "back" antepone ←, "forward" agrega →, "external" agrega ↗. */
  arrow?: 'back' | 'forward' | 'external';
  align?: 'left' | 'center';
}

/** Enlace verde del Figma ("Ver detalle →", "← Volver a iniciar sesión", "Abrir en mapas ↗"). */
export function LinkButton({
  label,
  onPress,
  disabled,
  arrow,
  align = 'left',
}: Props) {
  const { colors } = useTheme();
  const text =
    arrow === 'back'
      ? `← ${label}`
      : arrow === 'forward'
      ? `${label}  →`
      : arrow === 'external'
      ? `${label}  ↗`
      : label;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={8}
      style={[
        styles.base,
        align === 'center' && styles.center,
        disabled && styles.inactive,
      ]}
    >
      <AppText style={[styles.label, { color: colors.link }]}>{text}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { paddingVertical: 4, alignSelf: 'flex-start' },
  center: { alignSelf: 'center' },
  inactive: { opacity: 0.5 },
  label: { fontFamily: fonts.semibold, fontSize: 14 },
});
