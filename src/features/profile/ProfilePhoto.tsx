import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { deleteMeProfileImage, sessionManager } from '../../shared/api';
import {
  IMAGE_MAX_BYTES,
  IMAGE_TYPES,
  imageUri,
  uploadImage,
} from '../../shared/api/images';
import { AppText, RemoteImage, fonts, useTheme } from '../../ui';
import type { Message } from '../auth/FormMessage';
import { commonMessage } from '../auth/messages';

interface Props {
  imageUrl?: string;
  initials: string;
  onChanged(): void;
  onMessage(message: Message): void;
}

/** Foto de perfil propia (HU-M1-05): ver, subir o reemplazar desde la galería, y quitar. */
export function ProfilePhoto({
  imageUrl,
  initials,
  onChanged,
  onMessage,
}: Props) {
  const { colors } = useTheme();
  const [headers, setHeaders] = useState<Record<string, string> | undefined>();
  const [busy, setBusy] = useState(false);
  // Cambia al subir una foto nueva para no mostrar la anterior desde la caché.
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    sessionManager.getAccessToken().then(token => {
      if (active && token) setHeaders({ Authorization: `Bearer ${token}` });
    });
    return () => {
      active = false;
    };
  }, [imageUrl, version]);

  async function pick() {
    const result = await launchImageLibrary({
      mediaType: 'photo',
      selectionLimit: 1,
      maxWidth: 2048,
      maxHeight: 2048,
      quality: 0.8,
    });
    if (result.didCancel) return;
    const asset = result.assets?.[0];
    if (result.errorCode || !asset?.uri) {
      onMessage({
        kind: 'error',
        text: 'No se pudo abrir la galería. Revisa los permisos de la app.',
      });
      return;
    }
    const type = asset.type ?? 'image/jpeg';
    if (!IMAGE_TYPES.includes(type)) {
      onMessage({ kind: 'error', text: 'La foto debe ser JPEG, PNG o WebP.' });
      return;
    }
    if (asset.fileSize && asset.fileSize > IMAGE_MAX_BYTES) {
      onMessage({ kind: 'error', text: 'La foto supera los 5 MB.' });
      return;
    }
    setBusy(true);
    try {
      await uploadImage('/me/profile-image', {
        uri: asset.uri,
        type,
        fileName: asset.fileName ?? 'perfil.jpg',
      });
      setVersion(v => v + 1);
      onMessage({ kind: 'ok', text: 'Actualizamos tu foto de perfil.' });
      onChanged();
    } catch (error) {
      onMessage({ kind: 'error', text: commonMessage(error) });
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      await deleteMeProfileImage();
      onMessage({ kind: 'ok', text: 'Quitamos tu foto de perfil.' });
      onChanged();
    } catch (error) {
      onMessage({ kind: 'error', text: commonMessage(error) });
    } finally {
      setBusy(false);
    }
  }

  const uri = imageUrl ? `${imageUri(imageUrl, true)}&v=${version}` : undefined;
  return (
    <View style={styles.root}>
      {uri && headers ? (
        <RemoteImage
          uri={uri}
          headers={headers}
          style={styles.avatar}
          fallback={initials}
          accessibilityLabel="Foto de perfil"
        />
      ) : (
        <View
          accessibilityRole="image"
          accessibilityLabel="Foto de perfil"
          style={[
            styles.avatar,
            styles.initialsBox,
            { backgroundColor: colors.success },
          ]}
        >
          <AppText style={styles.initials}>{initials}</AppText>
        </View>
      )}
      <AppText variant="caption" muted style={styles.center}>
        Opcional · JPEG, PNG o WebP de hasta 5 MB.
      </AppText>
      <View style={styles.actions}>
        <SmallButton
          label={busy ? 'Guardando…' : imageUrl ? 'Cambiar foto' : 'Subir foto'}
          onPress={() => {
            pick();
          }}
          disabled={busy}
        />
        {imageUrl ? (
          <SmallButton
            label="Quitar foto"
            onPress={() => {
              remove();
            }}
            disabled={busy}
          />
        ) : null}
      </View>
    </View>
  );
}

/** Botón blanco pequeño con borde, como "Cambiar foto" y "Quitar foto" del Figma. */
function SmallButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress(): void;
  disabled?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.small,
        { backgroundColor: colors.surface, borderColor: colors.border },
        disabled && styles.inactive,
      ]}
    >
      <AppText style={styles.smallLabel}>{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: 'center', gap: 10 },
  avatar: { width: 88, height: 88, borderRadius: 44 },
  initialsBox: { alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: fonts.display, fontSize: 30, color: '#FFFFFF' },
  center: { textAlign: 'center' },
  actions: { flexDirection: 'row', gap: 12 },
  small: {
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 18,
  },
  smallLabel: { fontFamily: fonts.semibold, fontSize: 13 },
  inactive: { opacity: 0.5 },
});
