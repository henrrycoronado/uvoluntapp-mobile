import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { fonts } from '../tokens';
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
        <AppText muted style={styles.tagline}>
          PASTORAL UNIVERSITARIA · UCB
        </AppText>
      </View>
    </View>
  );
}

const hero = {
  login: require('../assets/images/auth-login.jpg'),
  register: require('../assets/images/auth-register.jpg'),
};

/** Foto con frase de las pantallas de inicio de sesión y registro (Figma AUTH 01 y 02). */
export function AuthHero({
  kind,
  caption,
}: {
  kind: 'login' | 'register';
  caption: string;
}) {
  return (
    <View style={[styles.hero, kind === 'register' && styles.heroShort]}>
      <Image
        source={hero[kind]}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
      />
      <View style={styles.caption}>
        <AppText style={styles.captionText}>{caption}</AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logo: { width: 30, height: 36 },
  name: { fontFamily: fonts.display, fontSize: 18, letterSpacing: 0.3 },
  tagline: { fontFamily: fonts.medium, fontSize: 10 },
  hero: {
    height: 170,
    borderRadius: 16,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  heroShort: { height: 100 },
  caption: {
    backgroundColor: 'rgba(24,24,27,0.72)',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  captionText: { fontFamily: fonts.semibold, fontSize: 13, color: '#FFFFFF' },
});
