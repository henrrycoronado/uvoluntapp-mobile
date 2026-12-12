import React from 'react';
import { StyleSheet, Text, TextProps, TextStyle } from 'react-native';
import { useTheme } from '../theme';
import { fonts, type TypographyVariant } from '../tokens';

interface Props extends TextProps {
  variant?: TypographyVariant;
  muted?: boolean;
}

/** Con fuentes propias, el grosor se elige por archivo: un fontWeight del estilo cambia a la variante de Inter que corresponde. */
function weightFamily(style: TextStyle): string | undefined {
  if (!style.fontWeight || style.fontFamily?.startsWith('SpaceGrotesk')) {
    return undefined;
  }
  const w = Number(style.fontWeight);
  if (w >= 700) return fonts.bold;
  if (w >= 600) return fonts.semibold;
  if (w >= 500) return fonts.medium;
  return fonts.regular;
}

export function AppText({ variant = 'body', muted, style, ...rest }: Props) {
  const { colors, typography } = useTheme();
  const flat = StyleSheet.flatten([
    typography[variant],
    { color: muted ? colors.textMuted : colors.text },
    style,
  ]) as TextStyle;
  const family = weightFamily(flat);
  return (
    <Text
      {...rest}
      style={
        family ? { ...flat, fontFamily: family, fontWeight: undefined } : flat
      }
    />
  );
}
