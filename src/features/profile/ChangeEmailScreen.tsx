import React, { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import {
  ApiError,
  requestEmailChange,
  verifyEmailChange,
} from '../../shared/api';
import { AppButton, AppText, FormScreen, TextField } from '../../ui';
import { FormMessage, type Message } from '../auth/FormMessage';
import { codeMessage, commonMessage } from '../auth/messages';
import {
  LIMITS,
  codeError,
  collectErrors,
  emailError,
} from '../auth/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'ChangeEmail'>;

/** Contraseña actual incorrecta: 403 INVALID_PASSWORD, la sesión sigue vigente (un 401 la cerraría). */
function isInvalidPassword(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.status === 403 &&
    error.problem?.code === 'INVALID_PASSWORD'
  );
}

/** Cambio del correo de acceso con contraseña y código enviado al correo nuevo (HU-M1-13). */
export function ChangeEmailScreen({ navigation }: Props) {
  const [step, setStep] = useState<'request' | 'verify'>('request');
  const [newEmail, setNewEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState<{
    newEmail?: string;
    password?: string;
    code?: string;
  }>({});
  const [message, setMessage] = useState<Message>(null);
  const [busy, setBusy] = useState(false);

  async function request() {
    setMessage(null);
    const found = collectErrors({
      newEmail: emailError(newEmail),
      password: password ? undefined : 'Escribe tu contraseña actual.',
    });
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await requestEmailChange({ newEmail: newEmail.trim(), password });
      setStep('verify');
      setMessage({
        kind: 'ok',
        text: `Enviamos un código de seis dígitos a ${newEmail.trim()}.`,
      });
    } catch (error) {
      setMessage({
        kind: 'error',
        text: isInvalidPassword(error)
          ? 'La contraseña no es correcta.'
          : commonMessage(error),
      });
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    setMessage(null);
    const found = codeError(code);
    setErrors({ code: found });
    if (found) return;
    setBusy(true);
    try {
      await verifyEmailChange({ code });
      navigation.goBack();
    } catch (error) {
      setMessage({ kind: 'error', text: codeMessage(error) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <FormScreen>
      <AppText variant="title">Cambiar correo de acceso</AppText>
      <FormMessage message={message} />
      {step === 'request' ? (
        <>
          <TextField
            label="Correo nuevo"
            value={newEmail}
            onChangeText={setNewEmail}
            error={errors.newEmail}
            maxLength={LIMITS.email}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextField
            label="Contraseña actual"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            maxLength={LIMITS.password}
            secureTextEntry
          />
          <AppButton
            label="Enviar código"
            onPress={() => {
              request();
            }}
            loading={busy}
          />
        </>
      ) : (
        <>
          <TextField
            label="Código"
            value={code}
            onChangeText={v => setCode(v.replace(/\D/g, '').slice(0, 6))}
            error={errors.code}
            keyboardType="number-pad"
            maxLength={6}
            autoComplete="one-time-code"
          />
          <AppButton
            label="Confirmar cambio"
            onPress={() => {
              verify();
            }}
            loading={busy}
          />
        </>
      )}
    </FormScreen>
  );
}
