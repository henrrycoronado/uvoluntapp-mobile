import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';
import { AppText } from './AppText';

/** Encabezado de marca de las pantallas de acceso (U-VOLUNTAPP · Pastoral Universitaria). */
export function BrandHeader() {
  const { colors } = useTheme();
  return (
    <View style={styles.row} accessibilityRole="header">
      <View style={styles.mark}>
        <View style={[styles.bar, styles.vertical, styles.red]} />
        <View style={[styles.bar, styles.horizontal, styles.blue]} />
        <View style={[styles.dot, { backgroundColor: colors.primary }]} />
      </View>
      <View>
        <AppText style={styles.name}>U-VOLUNTAPP</AppText>
        <AppText variant="caption" muted>
          PASTORAL UNIVERSITARIA · UCB
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mark: { width: 32, height: 32 },
  bar: { position: 'absolute', borderRadius: 3 },
  vertical: { left: 12, top: 0, width: 8, height: 32 },
  horizontal: { left: 0, top: 10, width: 32, height: 8 },
  red: { backgroundColor: '#E53935' },
  blue: { backgroundColor: '#1E88E5' },
  dot: {
    position: 'absolute',
    right: 2,
    bottom: 2,
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  name: { fontSize: 18, fontWeight: '800', letterSpacing: 0.5 },
});
