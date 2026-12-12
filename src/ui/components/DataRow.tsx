import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from './AppText';

/** Dato de una tarjeta de detalle: etiqueta gris a la izquierda y valor a la derecha (Figma · Fecha y horario). */
export function DataRow({
  label,
  value,
}: {
  label: string;
  value?: string | number | null;
}) {
  if (value === undefined || value === null || value === '') return null;
  return (
    <View style={styles.row}>
      <AppText muted style={styles.text}>
        {label}
      </AppText>
      <AppText style={[styles.text, styles.value]}>{String(value)}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  text: { fontSize: 13 },
  value: { fontWeight: '600', flexShrink: 1, textAlign: 'right' },
});
