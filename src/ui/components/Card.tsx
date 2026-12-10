import React from 'react';
import { Pressable, View } from 'react-native';
import { useTheme } from '../theme';

interface Props {
  children: React.ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
}

/** Tarjeta de lista; pulsable cuando recibe onPress. */
export function Card({ children, onPress, accessibilityLabel }: Props) {
  const { colors, radius, spacing } = useTheme();
  const style = {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
  };
  if (!onPress) {
    return <View style={style}>{children}</View>;
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={style}
    >
      {children}
    </Pressable>
  );
}
