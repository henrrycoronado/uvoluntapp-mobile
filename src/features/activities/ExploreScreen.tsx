import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import { Chip, FormScreen, ScreenTitle, TabHeader } from '../../ui';
import { ProgramsScreen } from '../programs/ProgramsScreen';
import { CalendarScreen } from './CalendarScreen';
import { CatalogScreen } from './CatalogScreen';

type View_ = 'programs' | 'list' | 'calendar';

/** Explorar (Figma MOB · EXPLORAR 01 a 04): programas y actividades publicadas, en lista o calendario. */
export function ExploreScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [view, setView] = useState<View_>('programs');
  const nav = navigation as never;
  return (
    <FormScreen>
      <TabHeader label="Explorar" />
      <ScreenTitle
        title="Explorar"
        subtitle="Programas y actividades publicadas de Pastoral."
      />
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
      {view === 'programs' ? (
        <ProgramsScreen
          embedded
          navigation={nav}
          route={{ key: 'explore-programs', name: 'Programs' } as never}
        />
      ) : null}
      {view === 'list' ? (
        <CatalogScreen
          embedded
          navigation={nav}
          route={{ key: 'explore-list', name: 'Catalog' } as never}
        />
      ) : null}
      {view === 'calendar' ? (
        <CalendarScreen
          embedded
          navigation={nav}
          route={{ key: 'explore-calendar', name: 'Calendar' } as never}
        />
      ) : null}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
});
