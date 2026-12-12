import React, { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import { getMyProfile, updateMyProfile } from '../../shared/api';
import { useResource } from '../../shared/hooks/useResource';
import { useSession } from '../../shared/session/SessionProvider';
import { ROLE_LABEL } from '../../shared/format/labels';
import {
  AppButton,
  AppText,
  Card,
  FormScreen,
  LinkButton,
  StatusMessage,
  TextField,
  useTheme,
} from '../../ui';
import { FormMessage, type Message } from '../auth/FormMessage';
import { commonMessage } from '../auth/messages';
import {
  LIMITS,
  collectErrors,
  phoneError,
  requiredError,
} from '../auth/validation';
import { ProfilePhoto } from './ProfilePhoto';
import { activeRoles } from './roles';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type Field = 'firstName' | 'lastName' | 'phone';

/** Perfil propio (HU-M1-05): solo se editan los campos que la API permite. */
export function ProfileScreen() {
  const navigation = useNavigation<Nav>();
  const { signOut } = useSession();
  const profile = useResource(() => getMyProfile(), []);
  const [form, setForm] = useState<Record<Field, string>>({
    firstName: '',
    lastName: '',
    phone: '',
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [message, setMessage] = useState<Message>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile.data) {
      setForm({
        firstName: profile.data.firstName,
        lastName: profile.data.lastName,
        phone: profile.data.phone ?? '',
      });
    }
  }, [profile.data]);

  const set = (field: Field) => (value: string) =>
    setForm(f => ({ ...f, [field]: value }));

  async function save() {
    setMessage(null);
    const found = collectErrors<Field>({
      firstName: requiredError(form.firstName, 'tu nombre'),
      lastName: requiredError(form.lastName, 'tu apellido'),
      phone: phoneError(form.phone),
    });
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      await updateMyProfile({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
      });
      setMessage({ kind: 'ok', text: 'Guardamos tus datos.' });
      profile.reload();
    } catch (error) {
      setMessage({ kind: 'error', text: commonMessage(error) });
    } finally {
      setSaving(false);
    }
  }

  if (profile.loading && !profile.data) {
    return (
      <FormScreen>
        <ActivityIndicator accessibilityLabel="Cargando" />
      </FormScreen>
    );
  }
  if (profile.error || !profile.data) {
    return (
      <FormScreen>
        <StatusMessage
          kind={profile.error?.kind ?? 'error'}
          message={profile.error?.message ?? 'No pudimos cargar tu perfil.'}
          onRetry={profile.reload}
        />
      </FormScreen>
    );
  }

  const data = profile.data;
  const roles = activeRoles(data);
  return (
    <FormScreen>
      <AppText variant="title">Mi perfil</AppText>
      <ProfilePhoto
        imageUrl={data.imageUrl}
        initials={`${data.firstName.charAt(0)}${data.lastName.charAt(
          0,
        )}`.toUpperCase()}
        onChanged={profile.reload}
        onMessage={setMessage}
      />
      <FormMessage message={message} />
      <TextField
        label="Nombres"
        value={form.firstName}
        onChangeText={set('firstName')}
        error={errors.firstName}
        maxLength={LIMITS.personName}
      />
      <TextField
        label="Apellidos"
        value={form.lastName}
        onChangeText={set('lastName')}
        error={errors.lastName}
        maxLength={LIMITS.personName}
      />
      <TextField
        label="Teléfono"
        value={form.phone}
        onChangeText={set('phone')}
        error={errors.phone}
        maxLength={LIMITS.phone}
        keyboardType="phone-pad"
      />
      <AppButton
        label="Guardar cambios"
        onPress={() => {
          save();
        }}
        loading={saving}
      />

      <Card>
        <AppText variant="subtitle">Correo de acceso</AppText>
        <AppText>{data.email}</AppText>
        <LinkButton
          label="Cambiar correo de acceso"
          onPress={() => navigation.navigate('ChangeEmail')}
        />
      </Card>
      <Card>
        <AppText variant="subtitle">Correo institucional</AppText>
        {data.institutionalEmail && data.institutionalEmailVerifiedAt ? (
          <AppText>{data.institutionalEmail} (verificado)</AppText>
        ) : (
          <>
            <AppText muted>
              Sin verificar. Lo necesitas para registrar compromisos de horas.
            </AppText>
            <LinkButton
              label="Verificar correo institucional"
              onPress={() => navigation.navigate('InstitutionalEmail')}
            />
          </>
        )}
      </Card>
      {roles.length ? (
        <Card>
          <AppText variant="subtitle">Roles asignados</AppText>
          {roles.map(r => (
            <AppText key={r.id}>
              {ROLE_LABEL[r.role]}
              {r.scope === 'GLOBAL' ? ' (toda la Pastoral)' : ''}
            </AppText>
          ))}
        </Card>
      ) : null}
      <ThemeChoice />
      <AppButton
        label="Cerrar sesión"
        variant="outline"
        onPress={() => {
          signOut();
        }}
      />
    </FormScreen>
  );
}

/** Preferencia de tema: empieza en claro y la elección queda guardada en el teléfono. */
function ThemeChoice() {
  const { mode, setMode } = useTheme();
  return (
    <Card>
      <AppText variant="subtitle">Tema</AppText>
      <AppButton
        label={mode === 'dark' ? 'Usar tema claro' : 'Usar tema oscuro'}
        variant="outline"
        onPress={() => setMode(mode === 'dark' ? 'light' : 'dark')}
      />
    </Card>
  );
}
