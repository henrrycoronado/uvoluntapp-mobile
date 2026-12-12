import React, { useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  ImageStyle,
  StyleProp,
} from 'react-native';

/** Imagen remota que, si falta o no carga, muestra la foto ilustrativa indicada (Figma). */
export function Photo({
  uri,
  fallback,
  style,
  accessibilityLabel,
}: {
  uri?: string;
  fallback: ImageSourcePropType;
  style: StyleProp<ImageStyle>;
  accessibilityLabel: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <Image
      accessibilityLabel={accessibilityLabel}
      source={uri && !failed ? { uri } : fallback}
      onError={() => setFailed(true)}
      resizeMode="cover"
      style={style}
    />
  );
}
