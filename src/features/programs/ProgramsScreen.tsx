import React from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import { listCatalogPrograms } from '../../shared/api';
import { imageUri } from '../../shared/api/images';
import { useResource } from '../../shared/hooks/useResource';
import {
  AppText,
  Badge,
  Card,
  FormScreen,
  LinkButton,
  Photo,
  ScreenTitle,
  StatusMessage,
} from '../../ui';
import { fallbackPhoto } from '../activities/visual';

type Props = NativeStackScreenProps<RootStackParamList, 'Programs'> & {
  /** Dentro de Explorar: sin pantalla ni título propios. */
  embedded?: boolean;
};

/** Programas activos (Figma EXPLORAR 01); al tocar uno se abre su ficha con sus actividades. */
export function ProgramsScreen({ navigation, embedded }: Props) {
  const programs = useResource(
    () => listCatalogPrograms({ pageSize: '100' }),
    [],
  );
  const content = (
    <>
      {embedded ? null : (
        <ScreenTitle
          title="Programas"
          subtitle="Programas de voluntariado activos."
        />
      )}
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
      {programs.data?.items.map(p => {
        const open = () =>
          navigation.navigate('Catalog', {
            programId: p.id,
            programName: p.name,
            programDescription: p.description,
            programImageUrl: p.imageUrl,
          });
        return (
          <Card key={p.id} accessibilityLabel={p.name} onPress={open}>
            <Photo
              uri={p.imageUrl ? imageUri(p.imageUrl) : undefined}
              fallback={fallbackPhoto(p.id)}
              style={styles.image}
              accessibilityLabel={`Portada de ${p.name}`}
            />
            <Badge label="Activo" tone="success" />
            <AppText variant="subtitle">{p.name}</AppText>
            {p.description ? (
              <AppText variant="caption" muted>
                {p.description}
              </AppText>
            ) : null}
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
            <LinkButton arrow="forward" label="Ver programa" onPress={open} />
          </Card>
        );
      })}
      <AppText variant="caption" muted>
        Solo se muestran programas activos. Los inactivos y archivados no
        aparecen en el catálogo.
      </AppText>
    </>
  );
  return embedded ? content : <FormScreen>{content}</FormScreen>;
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 120, borderRadius: 10 },
});
