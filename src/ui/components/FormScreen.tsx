import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';

/** Pantalla desplazable para formularios y listas cortas; respeta el teclado. */
export function FormScreen({
  children,
  safeTop,
}: {
  children: React.ReactNode;
  /** Para pantallas sin barra superior (acceso): deja el alto de la barra de estado. */
  safeTop?: boolean;
}) {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: spacing.lg,
          paddingTop: spacing.md + (safeTop ? insets.top + spacing.sm : 0),
          paddingBottom: spacing.xl + insets.bottom,
          gap: spacing.section,
        }}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
