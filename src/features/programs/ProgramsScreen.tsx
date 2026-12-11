import React from 'react';
import { ActivityIndicator } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import { listCatalogPrograms } from '../../shared/api';
import { useResource } from '../../shared/hooks/useResource';
import { StyleSheet } from 'react-native';
import { imageUri } from '../../shared/api/images';
import {
  AppText,
  Card,
  FormScreen,
  RemoteImage,
  StatusMessage,
} from '../../ui';

type Props = NativeStackScreenProps<RootStackParamList, 'Programs'>;

/** Programas activos; al tocar uno se abren sus actividades publicadas. */
export function ProgramsScreen({ navigation }: Props) {
  const programs = useResource(
    () => listCatalogPrograms({ pageSize: '100' }),
    [],
  );
  return (
    <FormScreen>
      <AppText variant="title">Programas</AppText>
      {programs.loading ? (
        <ActivityIndicator accessibilityLabel="Cargando" />
      ) : null}
      {programs.error ? (
        <StatusMessage
          kind={programs.error.kind}
          message={programs.error.message}
          onRetry={programs.reload}
        />
      ) : null}
      {programs.data && programs.data.items.length === 0 ? (
        <AppText muted>No hay programas activos por ahora.</AppText>
      ) : null}
      {programs.data?.items.map(p => (
        <Card
          key={p.id}
          accessibilityLabel={p.name}
          onPress={() =>
            navigation.navigate('Catalog', {
              programId: p.id,
              programName: p.name,
            })
          }
        >
          {p.imageUrl ? (
            <RemoteImage
              uri={imageUri(p.imageUrl)}
              style={styles.image}
              accessibilityLabel={`Portada de ${p.name}`}
            />
          ) : null}
          <AppText variant="subtitle">{p.name}</AppText>
          {p.description ? <AppText>{p.description}</AppText> : null}
          {p.referenceSchedule ? (
            <AppText variant="caption" muted>
              Horario de referencia: {p.referenceSchedule}
            </AppText>
          ) : null}
          {p.contact ? (
            <AppText variant="caption" muted>
              Contacto: {p.contact}
            </AppText>
          ) : null}
        </Card>
      ))}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 140, borderRadius: 8 },
});
