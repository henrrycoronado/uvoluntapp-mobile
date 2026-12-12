import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';
import { fonts } from '../tokens';
import { AppText } from './AppText';

/** Título grande de la pantalla con su bajada (Figma: Space Grotesk 28 y texto gris 14). */
export function ScreenTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <View style={styles.title} accessibilityRole="header">
      <AppText variant="title">{title}</AppText>
      {subtitle ? <AppText muted>{subtitle}</AppText> : null}
    </View>
  );
}

/** Barra superior de las pestañas: miga de pan gris a la izquierda y, si se pasa, el avatar con iniciales. */
export function TabHeader({
  label,
  initials,
}: {
  label: string;
  initials?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.tabHeader}>
      <AppText style={[styles.crumb, { color: colors.textMuted }]}>
        {label}
      </AppText>
      {initials ? (
        <View
          style={[styles.avatar, { backgroundColor: colors.success }]}
          accessibilityLabel={`Iniciales ${initials}`}
        >
          <AppText style={styles.initials}>{initials}</AppText>
        </View>
      ) : null}
    </View>
  );
}

/** Antetítulo verde de los pasos de acceso ("RECUPERAR ACCESO · PASO 1 DE 3"). */
export function StepLabel({ label }: { label: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.step}>
      <AppText style={[styles.stepText, { color: colors.success }]}>
        {label.toUpperCase()}
      </AppText>
      <AppText style={[styles.stepBrand, { color: colors.textMuted }]}>
        U-VOLUNTAPP
      </AppText>
    </View>
  );
}

/** Pie discreto de las pantallas de acceso. */
export function AuthFooter({
  text = 'Protegemos los datos de tu cuenta y tu participación.',
}: {
  text?: string;
}) {
  return (
    <AppText variant="caption" muted>
      {text}
    </AppText>
  );
}

const styles = StyleSheet.create({
  title: { gap: 4 },
  tabHeader: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  crumb: { fontFamily: fonts.medium, fontSize: 13 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { fontFamily: fonts.display, fontSize: 14, color: '#FFFFFF' },
  step: { flexDirection: 'row', gap: 24, alignItems: 'center' },
  stepText: { fontFamily: fonts.semibold, fontSize: 11 },
  stepBrand: { fontFamily: fonts.medium, fontSize: 10 },
});
