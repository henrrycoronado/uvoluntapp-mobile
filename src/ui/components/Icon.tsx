import React from 'react';
import { Image, ImageStyle, StyleProp } from 'react-native';

/** Íconos del Figma (trazo de 1,5 px), exportados en negro y teñidos con tintColor. */
const icons = {
  inicio: require('../assets/icons/inicio.png'),
  explorar: require('../assets/icons/explorar.png'),
  inscripciones: require('../assets/icons/inscripciones.png'),
  avisos: require('../assets/icons/avisos.png'),
  cuenta: require('../assets/icons/cuenta.png'),
  atras: require('../assets/icons/atras.png'),
  chevron: require('../assets/icons/chevron.png'),
  consola: require('../assets/icons/consola.png'),
  correo: require('../assets/icons/correo.png'),
  info: require('../assets/icons/info.png'),
  check: require('../assets/icons/check.png'),
};

export type IconName = keyof typeof icons;

export function Icon({
  name,
  size = 22,
  color,
  style,
}: {
  name: IconName;
  size?: number;
  color: string;
  style?: StyleProp<ImageStyle>;
}) {
  return (
    <Image
      source={icons[name]}
      style={[{ width: size, height: size, tintColor: color }, style]}
      accessibilityIgnoresInvertColors
    />
  );
}
