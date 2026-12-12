import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useTheme } from '../theme';
import { fonts } from '../tokens';
import { AppText } from './AppText';

interface Props {
  label: string;
  selected: boolean;
  onPress(): void;
}

/** Selector en forma de píldora (Figma: negro cuando está activo, blanco con borde si no). */
export function Chip({ label, selected, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.base,
        {
          borderColor: selected ? colors.text : colors.border,
          backgroundColor: selected ? colors.text : colors.surface,
        },
      ]}
    >
      <AppText
        style={[
          styles.label,
          { color: selected ? colors.background : colors.text },
        ]}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 16,
  },
  label: { fontFamily: fonts.semibold, fontSize: 13 },
});
