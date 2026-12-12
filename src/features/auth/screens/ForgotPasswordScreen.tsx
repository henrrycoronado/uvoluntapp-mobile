import React, { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../app/navigation/types';
import { forgotPassword } from '../../../shared/api';
import {
  AppButton,
  AuthFooter,
  BrandHeader,
  Notice,
  ScreenTitle,
  StepLabel,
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
    <FormScreen safeTop>
      <BrandHeader />
      <StepLabel label="Recuperar acceso · Paso 1 de 3" />
      <ScreenTitle
        title="¿Olvidaste tu contraseña?"
        subtitle="Escribe el correo asociado para solicitar un código de recuperación."
      />
      <FormMessage message={message} />
      <TextField
        inset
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
      <Notice message="Si corresponde a una cuenta registrada, enviaremos un código. Por seguridad, la respuesta no revela si el correo existe." />
      <AppButton
        label="Enviar código"
        onPress={() => {
          submit();
        }}
        loading={submitting}
      />
      <LinkButton
        arrow="back"
        label="Volver a iniciar sesión"
        onPress={() => navigation.navigate('SignIn')}
      />
      <AuthFooter />
    </FormScreen>
  );
}
