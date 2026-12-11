import React, { useState } from 'react';
import { Image, ImageStyle, StyleProp, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';
import { AppText } from './AppText';

interface Props {
  uri?: string;
  /** Encabezados para imágenes protegidas (por ejemplo, la foto de perfil). */
  headers?: Record<string, string>;
  style: StyleProp<ImageStyle>;
  /** Texto del marcador cuando no hay imagen o no carga (por ejemplo, las iniciales). */
  fallback?: string;
  accessibilityLabel: string;
}

/** Imagen remota con marcador de posición si falta o falla. */
export function RemoteImage({
  uri,
  headers,
  style,
  fallback,
  accessibilityLabel,
}: Props) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);
  if (!uri || failed) {
    return (
      <View
        accessibilityRole="image"
        accessibilityLabel={accessibilityLabel}
        style={[style, styles.placeholder, { backgroundColor: colors.surface }]}
      >
        {fallback ? <AppText muted>{fallback}</AppText> : null}
      </View>
    );
  }
  return (
    <Image
      accessibilityLabel={accessibilityLabel}
      source={{ uri, headers }}
      style={style}
      onError={() => setFailed(true)}
      resizeMode="cover"
    />
  );
}

const styles = StyleSheet.create({
  placeholder: { alignItems: 'center', justifyContent: 'center' },
});
