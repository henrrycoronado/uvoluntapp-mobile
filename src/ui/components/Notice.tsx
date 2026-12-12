import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

/**
 * Caja de ayuda. info: gris, para explicaciones del flujo (Figma de acceso);
 * notice: ámbar con ícono, para avisos como "Los roles son asignados por un administrador".
 */
export function Notice({
  message,
  tone = 'info',
}: {
  message: string;
  tone?: 'info' | 'notice';
}) {
  const { colors } = useTheme();
  const notice = tone === 'notice';
  return (
    <View
      accessibilityRole="text"
      accessibilityLiveRegion="polite"
      style={[
        styles.base,
        { backgroundColor: notice ? colors.notice : colors.infoBox },
      ]}
    >
      {notice ? <Icon name="info" size={18} color={colors.noticeIcon} /> : null}
      <AppText muted style={styles.text}>
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    gap: 10,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 18,
  },
  text: { flex: 1, fontSize: 13, lineHeight: 19 },
});
