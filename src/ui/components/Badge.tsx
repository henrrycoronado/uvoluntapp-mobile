import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';
import { fonts } from '../tokens';
import { AppText } from './AppText';

export type BadgeTone = 'published' | 'success' | 'neutral' | 'danger';

/** Etiqueta de estado en mayúsculas (Figma: PUBLICADA, ACTIVO, FINALIZADA, CANCELADA…). */
export function Badge({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: BadgeTone;
}) {
  const { colors } = useTheme();
  const palette = {
    published: [colors.publishedBadge, colors.publishedBadgeText],
    success: [colors.successBackground, colors.success],
    neutral: [colors.neutralBadge, colors.neutralBadgeText],
    danger: [colors.errorBackground, colors.error],
  }[tone];
  return (
    <View style={[styles.base, { backgroundColor: palette[0] }]}>
      <AppText style={[styles.label, { color: palette[1] }]}>
        {label.toUpperCase()}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  label: { fontFamily: fonts.semibold, fontSize: 10 },
});
