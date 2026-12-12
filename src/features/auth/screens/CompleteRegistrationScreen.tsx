import React, { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../app/navigation/types';
import { completeRegistration } from '../../../shared/api';
import { AppButton, AppText, FormScreen, TextField } from '../../../ui';
import { FormMessage, type Message } from '../FormMessage';
import { commonMessage } from '../messages';
import {
  LIMITS,
  collectErrors,
  phoneError,
  requiredError,
} from '../validation';

type Props = NativeStackScreenProps<RootStackParamList, 'CompleteRegistration'>;
type Field = 'firstName' | 'lastName' | 'phone' | 'relation';

/** Correo externo confirmado: datos para que un ADMIN revise la solicitud. */
export function CompleteRegistrationScreen({ navigation, route }: Props) {
  const { email } = route.params;
  const [form, setForm] = useState<Record<Field, string>>({
    firstName: route.params.firstName,
    lastName: route.params.lastName,
    phone: route.params.phone,
    relation: '',
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [message, setMessage] = useState<Message>(null);
  const [submitting, setSubmitting] = useState(false);
  const set = (field: Field) => (value: string) =>
    setForm(f => ({ ...f, [field]: value }));

  async function submit() {
    setMessage(null);
    const found = collectErrors<Field>({
      firstName: requiredError(form.firstName, 'tu nombre'),
      lastName: requiredError(form.lastName, 'tu apellido'),
      phone: phoneError(form.phone),
      relation: requiredError(form.relation, 'tu relación con la Pastoral'),
    });
    setErrors(found);
    if (Object.keys(found).length) return;
    setSubmitting(true);
    try {
      await completeRegistration({
        email,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        relationWithPastoral: form.relation.trim(),
      });
      navigation.navigate('PendingReview');
    } catch (error) {
      setMessage({ kind: 'error', text: commonMessage(error) });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FormScreen>
      <AppText variant="title">Completa tu solicitud</AppText>
      <AppText muted>
        Tu correo es externo. Un administrador revisará estos datos antes de
        activar la cuenta.
      </AppText>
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
      <TextField
        label="Relación con la Pastoral"
        hint="Por ejemplo: exalumno, docente, voluntario de parroquia."
        value={form.relation}
        onChangeText={set('relation')}
        error={errors.relation}
        maxLength={LIMITS.relationship}
        multiline
      />
      <AppButton
        label="Enviar solicitud"
        onPress={() => {
          submit();
        }}
        loading={submitting}
      />
    </FormScreen>
  );
}
