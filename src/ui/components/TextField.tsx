import React from 'react';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { useTheme } from '../theme';
import { AppText } from './AppText';

interface Props extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  hint?: string;
}

/** Campo con etiqueta accesible, ayuda y error debajo. */
export function TextField({ label, error, hint, ...input }: Props) {
  const { colors, radius, spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xs }}>
      <AppText variant="caption" style={styles.label}>
        {label}
      </AppText>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        {...input}
        style={[
          styles.input,
          {
            borderColor: error ? colors.error : colors.border,
            borderRadius: radius.sm,
            paddingHorizontal: spacing.md,
            color: colors.text,
            backgroundColor:
              input.editable === false ? colors.surface : colors.background,
          },
        ]}
      />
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
  label: { fontWeight: '600' },
  input: { borderWidth: 1, minHeight: 48, fontSize: 16 },
});
