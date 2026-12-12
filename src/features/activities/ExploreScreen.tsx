import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import { AppText, Chip, useTheme } from '../../ui';
import { ProgramsScreen } from '../programs/ProgramsScreen';
import { CalendarScreen } from './CalendarScreen';
import { CatalogScreen } from './CatalogScreen';

type View_ = 'programs' | 'list' | 'calendar';

/** Explorar (Figma MOB · EXPLORAR 01 a 04): programas y actividades publicadas, en lista o calendario. */
export function ExploreScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { colors, spacing } = useTheme();
  const [view, setView] = useState<View_>('list');
  const nav = navigation as never;
  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { padding: spacing.md, gap: spacing.sm }]}>
        <AppText variant="title">Explorar</AppText>
        <AppText muted>Programas y actividades publicadas de Pastoral.</AppText>
        <View style={styles.row}>
          <Chip
            label="Programas"
            selected={view === 'programs'}
            onPress={() => setView('programs')}
          />
          <Chip
            label="Actividades"
            selected={view !== 'programs'}
            onPress={() => setView('list')}
          />
        </View>
        {view !== 'programs' ? (
          <View style={styles.row}>
            <Chip
              label="Lista"
              selected={view === 'list'}
              onPress={() => setView('list')}
            />
            <Chip
              label="Calendario"
              selected={view === 'calendar'}
              onPress={() => setView('calendar')}
            />
          </View>
        ) : null}
      </View>
      <View style={styles.root}>
        {view === 'programs' ? (
          <ProgramsScreen
            navigation={nav}
            route={{ key: 'explore-programs', name: 'Programs' } as never}
          />
        ) : null}
        {view === 'list' ? (
          <CatalogScreen
            navigation={nav}
            route={{ key: 'explore-list', name: 'Catalog' } as never}
          />
        ) : null}
        {view === 'calendar' ? (
          <CalendarScreen
            navigation={nav}
            route={{ key: 'explore-calendar', name: 'Calendar' } as never}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  row: { flexDirection: 'row', gap: 8 },
  header: { paddingBottom: 0 },
});
