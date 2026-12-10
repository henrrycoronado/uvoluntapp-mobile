import React from 'react';
import { ScrollView } from 'react-native';
import type { AcademicPeriodResponse } from '../../shared/api';
import { Chip, useTheme } from '../../ui';

interface Props {
  periods: AcademicPeriodResponse[];
  selected?: string;
  onSelect(periodId?: string): void;
}

/** Filtro por periodo académico. */
export function PeriodFilter({ periods, selected, onSelect }: Props) {
  const { spacing } = useTheme();
  if (!periods.length) return null;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: spacing.sm }}
    >
      <Chip
        label="Todos los periodos"
        selected={!selected}
        onPress={() => onSelect(undefined)}
      />
      {periods.map(p => (
        <Chip
          key={p.id}
          label={p.label}
          selected={selected === p.id}
          onPress={() => onSelect(p.id)}
        />
      ))}
    </ScrollView>
  );
}
