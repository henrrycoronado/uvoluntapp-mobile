import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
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
  Badge,
  Card,
  Chip,
  FormScreen,
  Icon,
  LinkButton,
  Notice,
  ScreenTitle,
  StatusMessage,
  TabHeader,
  TextField,
  fonts,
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
  const { colors } = useTheme();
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
      <TabHeader label="Mi cuenta" />
      <ScreenTitle
        title="Mi perfil"
        subtitle="Administra tu identidad y datos de contacto."
      />
      <ProfilePhoto
        imageUrl={data.imageUrl}
        initials={`${data.firstName.charAt(0)}${data.lastName.charAt(
          0,
        )}`.toUpperCase()}
        onChanged={profile.reload}
        onMessage={setMessage}
      />
      <FormMessage message={message} />
      <Card style={styles.section}>
        <AppText variant="subtitle">Información personal</AppText>
        <View style={styles.pair}>
          <View style={styles.half}>
            <TextField
              label="Nombres"
              value={form.firstName}
              onChangeText={set('firstName')}
              error={errors.firstName}
              maxLength={LIMITS.personName}
            />
          </View>
          <View style={styles.half}>
            <TextField
              label="Apellidos"
              value={form.lastName}
              onChangeText={set('lastName')}
              error={errors.lastName}
              maxLength={LIMITS.personName}
            />
          </View>
        </View>
        <TextField
          label="Correo de acceso"
          value={data.email}
          editable={false}
        />
        <View style={styles.pair}>
          <View style={styles.half}>
            <TextField
              label="Teléfono"
              value={form.phone}
              onChangeText={set('phone')}
              error={errors.phone}
              maxLength={LIMITS.phone}
              keyboardType="phone-pad"
            />
          </View>
          <View style={styles.half}>
            <AppText style={styles.fieldLabel}>Estado de cuenta</AppText>
            <View
              style={[
                styles.status,
                { backgroundColor: colors.successBackground },
              ]}
            >
              <AppText style={[styles.statusText, { color: colors.success }]}>
                {data.accountStatus === 'ACTIVE' ? 'Activa' : 'Inactiva'}
              </AppText>
            </View>
          </View>
        </View>
        <AppText variant="caption" muted>
          El teléfono debe cumplir el formato y ser único.
        </AppText>
        <AppButton
          label="Guardar cambios"
          onPress={() => {
            save();
          }}
          loading={saving}
        />
      </Card>

      <Card style={styles.section}>
        <AppText variant="subtitle">Correos</AppText>
        <View style={styles.mailRow}>
          <Icon name="correo" size={18} color={colors.text} />
          <AppText style={styles.mail}>{data.email}</AppText>
        </View>
        <LinkButton
          arrow="forward"
          label="Cambiar correo de acceso"
          onPress={() => navigation.navigate('ChangeEmail')}
        />
        {data.institutionalEmail && data.institutionalEmailVerifiedAt ? (
          <View style={styles.mailRow}>
            <Icon name="correo" size={18} color={colors.text} />
            <AppText style={styles.mail}>{data.institutionalEmail}</AppText>
            <Badge label="Verificado" tone="success" />
          </View>
        ) : (
          <>
            <AppText muted>
              Correo institucional sin verificar. Lo necesitas para registrar
              compromisos de horas.
            </AppText>
            <LinkButton
              arrow="forward"
              label="Verificar correo institucional"
              onPress={() => navigation.navigate('InstitutionalEmail')}
            />
          </>
        )}
      </Card>

      <View style={styles.section}>
        <AppText variant="subtitle">Mis ámbitos y roles</AppText>
        <Notice
          tone="notice"
          message="Los roles son asignados por un administrador. No puedes modificarlos."
        />
        <RoleCard
          badge="Voluntario"
          tone="success"
          detail="Rol por defecto para toda cuenta activa."
          scope="Global"
        />
        {roles.map(r => (
          <RoleCard
            key={r.id}
            badge={ROLE_LABEL[r.role]}
            tone="neutral"
            detail={ROLE_DETAIL[r.role]}
            scope={
              r.scope === 'GLOBAL'
                ? 'Toda la Pastoral'
                : r.scope === 'PROGRAM'
                ? 'Programa asignado'
                : 'Actividad asignada'
            }
          />
        ))}
      </View>
      <ThemeChoice />
      <LinkButton
        align="center"
        label="Cerrar sesión"
        onPress={() => {
          signOut();
        }}
      />
    </FormScreen>
  );
}

const ROLE_DETAIL: Record<keyof typeof ROLE_LABEL, string> = {
  ADMIN: 'Administra la Pastoral desde la consola web.',
  PROGRAM_LEADER: 'Gestiona programas y actividades asignadas.',
  OPERATIONAL_LEADER: 'Coordina en campo las actividades delegadas.',
};

/** Tarjeta de un rol vigente (Figma PERFIL 02): etiqueta, estado, descripción y ámbito. */
function RoleCard({
  badge,
  tone,
  detail,
  scope,
}: {
  badge: string;
  tone: 'success' | 'neutral';
  detail: string;
  scope: string;
}) {
  const { colors } = useTheme();
  return (
    <Card>
      <View style={styles.roleTop}>
        <Badge label={badge} tone={tone} />
        <AppText style={[styles.active, { color: colors.success }]}>
          ● Activo
        </AppText>
      </View>
      <AppText muted>{detail}</AppText>
      <AppText muted>
        Ámbito: <AppText style={styles.scope}>{scope}</AppText>
      </AppText>
    </Card>
  );
}

/** Preferencia de tema: empieza en claro y la elección queda guardada en el teléfono. */
function ThemeChoice() {
  const { mode, setMode } = useTheme();
  return (
    <Card style={styles.section}>
      <AppText variant="subtitle">Apariencia</AppText>
      <View style={styles.pair}>
        <Chip
          label="Claro"
          selected={mode === 'light'}
          onPress={() => setMode('light')}
        />
        <Chip
          label="Oscuro"
          selected={mode === 'dark'}
          onPress={() => setMode('dark')}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  section: { gap: 14 },
  pair: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  fieldLabel: { fontFamily: fonts.semibold, fontSize: 14, marginBottom: 6 },
  status: {
    minHeight: 50,
    borderRadius: 12,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  statusText: { fontFamily: fonts.semibold, fontSize: 15 },
  mailRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mail: { fontFamily: fonts.semibold, flexShrink: 1 },
  roleTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  active: { fontFamily: fonts.semibold, fontSize: 12 },
  scope: { fontFamily: fonts.semibold },
});
