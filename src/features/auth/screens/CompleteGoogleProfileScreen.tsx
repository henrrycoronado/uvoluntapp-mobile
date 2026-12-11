import React, { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../app/navigation/types';
import { AppButton, AppText, FormScreen, TextField } from '../../../ui';
import { FormMessage, type Message } from '../FormMessage';
import { useGoogleAuth } from '../useGoogleAuth';
import {
  LIMITS,
  collectErrors,
  phoneError,
  requiredError,
} from '../validation';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'CompleteGoogleProfile'
>;
type Field = 'firstName' | 'lastName' | 'phone';

/** Cuenta institucional nueva con Google: la API pide los datos de contacto antes de abrirla. */
export function CompleteGoogleProfileScreen({ route }: Props) {
  const { idToken, email } = route.params;
  const [form, setForm] = useState<Record<Field, string>>({
    firstName: route.params.firstName,
    lastName: route.params.lastName,
    phone: '',
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [message, setMessage] = useState<Message>(null);
  const google = useGoogleAuth(setMessage);
  const set = (field: Field) => (value: string) =>
    setForm(f => ({ ...f, [field]: value }));

  function submit() {
    const found = collectErrors<Field>({
      firstName: requiredError(form.firstName, 'tu nombre'),
      lastName: requiredError(form.lastName, 'tu apellido'),
      phone: phoneError(form.phone),
    });
    setErrors(found);
    if (Object.keys(found).length) return;
    google.complete({
      idToken,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      phone: form.phone.trim(),
    });
  }

  return (
    <FormScreen>
      <AppText variant="title">Completa tus datos</AppText>
      <AppText muted>Cuenta de Google: {email}</AppText>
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
        label="Crear mi cuenta"
        onPress={submit}
        loading={google.busy}
      />
    </FormScreen>
  );
}
