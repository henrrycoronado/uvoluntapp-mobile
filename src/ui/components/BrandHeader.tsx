import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';

const logo = require('../assets/logo.png');

/** Encabezado de marca de las pantallas de acceso: el mismo logo de la web (Figma · Logotipo original). */
export function BrandHeader() {
  return (
    <View style={styles.row} accessibilityRole="header">
      <Image
        source={logo}
        style={styles.logo}
        accessibilityIgnoresInvertColors
      />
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
  logo: { width: 30, height: 36 },
  name: { fontSize: 18, fontWeight: '800', letterSpacing: 0.5 },
});
