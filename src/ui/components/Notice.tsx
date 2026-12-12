import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../theme';
import { AppText } from './AppText';

/** Aviso informativo o de éxito dentro de un formulario. */
export function Notice({ message }: { message: string }) {
  const { colors, radius, spacing } = useTheme();
  return (
    <View
      accessibilityRole="text"
      accessibilityLiveRegion="polite"
      style={{
        backgroundColor: colors.surface,
        borderRadius: radius.md,
        padding: spacing.md,
      }}
    >
      <AppText>{message}</AppText>
    </View>
  );
}
