import React, { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../app/navigation/types';
import { forgotPassword } from '../../../shared/api';
import {
  AppButton,
  AppText,
  FormScreen,
  LinkButton,
  TextField,
} from '../../../ui';
import { FormMessage, type Message } from '../FormMessage';
import { commonMessage } from '../messages';
import { LIMITS, emailError } from '../validation';

type Props = NativeStackScreenProps<RootStackParamList, 'ForgotPassword'>;

/** Pide el código OTP de recuperación (HU-M1-09). */
export function ForgotPasswordScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [message, setMessage] = useState<Message>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    setMessage(null);
    const found = emailError(email);
    setError(found);
    if (found) return;
    setSubmitting(true);
    try {
      await forgotPassword({ email: email.trim() });
      navigation.navigate('ResetPassword', { email: email.trim() });
    } catch (caught) {
      setMessage({ kind: 'error', text: commonMessage(caught) });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FormScreen>
      <AppText variant="title">¿Olvidaste tu contraseña?</AppText>
      <AppText muted>
        Indica tu correo y te enviaremos un código de seis dígitos para crear
        una contraseña nueva.
      </AppText>
      <FormMessage message={message} />
      <TextField
        label="Correo electrónico"
        placeholder="nombre@ucb.edu.bo"
        value={email}
        onChangeText={setEmail}
        error={error}
        maxLength={LIMITS.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <AppText variant="caption" muted>
        Para proteger las cuentas, la respuesta no confirma si un correo está
        registrado.
      </AppText>
      <AppButton
        label="Enviar código"
        onPress={() => {
          submit();
        }}
        loading={submitting}
      />
      <LinkButton
        label="Volver a iniciar sesión"
        onPress={() => navigation.navigate('SignIn')}
      />
    </FormScreen>
  );
}
