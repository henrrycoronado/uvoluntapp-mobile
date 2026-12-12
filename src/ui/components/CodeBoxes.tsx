import React, { useRef } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useTheme } from '../theme';
import { fonts } from '../tokens';
import { AppText } from './AppText';

interface Props {
  label: string;
  value: string;
  onChange(value: string): void;
}

/** Código de 6 dígitos en casillas (Figma AUTH 04 y 06): un solo campo oculto recibe el teclado numérico. */
export function CodeBoxes({ label, value, onChange }: Props) {
  const { colors } = useTheme();
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  return (
    <View style={styles.root}>
      <AppText style={styles.label}>{label}</AppText>
      <Pressable
        onPress={() => input.current?.focus()}
        style={styles.row}
        accessible={false}
      >
        {Array.from({ length: 6 }, (_, i) => {
          const digit = value[i];
          const active = i === value.length;
          return (
            <View
              key={i}
              style={[
                styles.box,
                {
                  backgroundColor: colors.surface,
                  borderColor: digit || active ? colors.text : colors.border,
                },
                digit ? styles.filled : null,
              ]}
            >
              <AppText style={styles.digit}>{digit ?? '—'}</AppText>
            </View>
          );
        })}
      </Pressable>
      <TextInput
        ref={input}
        accessibilityLabel={label}
        value={value}
        onChangeText={text => onChange(text.replace(/\D/g, '').slice(0, 6))}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={6}
        caretHidden
        style={styles.hidden}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 12 },
  label: { fontFamily: fonts.semibold, fontSize: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  box: {
    width: 48,
    height: 56,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  filled: { borderWidth: 2 },
  digit: { fontFamily: fonts.display, fontSize: 22 },
  hidden: { position: 'absolute', opacity: 0, width: 1, height: 1 },
});
