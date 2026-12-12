import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTheme } from '../theme';
import { fonts } from '../tokens';
import { AppText } from './AppText';
import { Chip } from './Chip';

export interface FilterOption {
  label: string;
  value?: string;
}

export interface Filter {
  title: string;
  options: FilterOption[];
  value?: string;
  onChange(value?: string): void;
}

/**
 * Fila de filtros desplegables en píldora (Figma EXPLORAR 03: "2026-II ▾", "Programa ▾", "Estado ▾").
 * Al tocar uno, sus opciones aparecen debajo de la fila.
 */
export function FilterBar({ filters }: { filters: Filter[] }) {
  const { colors } = useTheme();
  const [open, setOpen] = useState<string | null>(null);
  const active = filters.find(f => f.title === open);
  return (
    <View style={styles.root}>
      <View style={styles.row}>
        {filters.map(f => {
          const current = f.options.find(o => o.value === f.value);
          const label =
            current && current.value !== undefined ? current.label : f.title;
          const expanded = open === f.title;
          return (
            <Pressable
              key={f.title}
              accessibilityRole="button"
              accessibilityLabel={`Filtro ${f.title}`}
              accessibilityState={{ expanded }}
              onPress={() => setOpen(expanded ? null : f.title)}
              style={[
                styles.pill,
                {
                  backgroundColor: colors.surface,
                  borderColor: expanded ? colors.text : colors.border,
                },
              ]}
            >
              <AppText style={styles.label}>{label} ▾</AppText>
            </Pressable>
          );
        })}
      </View>
      {active ? (
        <View style={styles.row}>
          {active.options.map(o => (
            <Chip
              key={o.label}
              label={o.label}
              selected={o.value === active.value}
              onPress={() => {
                active.onChange(o.value);
                setOpen(null);
              }}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 10 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  label: { fontFamily: fonts.semibold, fontSize: 13 },
});
