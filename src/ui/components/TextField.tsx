import React from 'react';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { useTheme } from '../theme';
import { fonts } from '../tokens';
import { AppText } from './AppText';

interface Props extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  hint?: string;
  /** inset: la etiqueta va dentro del recuadro, como los campos de acceso y registro del Figma. */
  inset?: boolean;
}

/** Campo con etiqueta accesible, ayuda y error debajo. */
export function TextField({ label, error, hint, inset, ...input }: Props) {
  const { colors, radius } = useTheme();
  const readOnly = input.editable === false;
  const box = {
    borderColor: error ? colors.error : colors.border,
    borderRadius: radius.md,
    backgroundColor: readOnly ? colors.neutralBadge : colors.surface,
  };
  const field = (
    <TextInput
      accessibilityLabel={label}
      placeholderTextColor={colors.iconMuted}
      {...input}
      style={[
        inset ? styles.insetInput : styles.input,
        { color: readOnly ? colors.textMuted : colors.text },
        !inset && [box, styles.outlined],
      ]}
    />
  );
  return (
    <View style={styles.root}>
      {inset ? (
        <View style={[box, styles.insetBox]}>
          <AppText style={[styles.insetLabel, { color: colors.textMuted }]}>
            {label}
          </AppText>
          {field}
        </View>
      ) : (
        <>
          <AppText style={styles.label}>{label}</AppText>
          {field}
        </>
      )}
      {error ? (
        <AppText variant="caption" style={{ color: colors.error }}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" muted>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 6 },
  label: { fontFamily: fonts.semibold, fontSize: 14 },
  outlined: { borderWidth: 1, paddingHorizontal: 16 },
  input: { minHeight: 50, fontSize: 15, fontFamily: fonts.regular },
  insetBox: { borderWidth: 1, paddingHorizontal: 14, paddingTop: 8 },
  insetLabel: { fontFamily: fonts.medium, fontSize: 11 },
  insetInput: {
    minHeight: 34,
    paddingVertical: 4,
    paddingHorizontal: 0,
    fontSize: 15,
    fontFamily: fonts.regular,
  },
});
