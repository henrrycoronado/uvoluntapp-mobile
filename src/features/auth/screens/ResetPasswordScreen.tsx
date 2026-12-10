import React, { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../app/navigation/types';
import { forgotPassword, resetPassword } from '../../../shared/api';
import {
  AppButton,
  AppText,
  FormScreen,
  LinkButton,
  TextField,
} from '../../../ui';
import { FormMessage, type Message } from '../FormMessage';
import { ResendCode } from '../ResendCode';
import { codeMessage } from '../messages';
import {
  LIMITS,
  PASSWORD_MIN,
  codeError,
  collectErrors,
  confirmError,
  passwordError,
} from '../validation';

type Props = NativeStackScreenProps<RootStackParamList, 'ResetPassword'>;
type Field = 'code' | 'password' | 'confirm';

/** Restablece la contraseña con el código OTP del correo (HU-M1-09). */
export function ResetPasswordScreen({ navigation, route }: Props) {
  const { email } = route.params;
  const [form, setForm] = useState<Record<Field, string>>({
    code: '',
    password: '',
    confirm: '',
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [message, setMessage] = useState<Message>({
    kind: 'ok',
    text: 'Si existe una cuenta con ese correo, te enviamos un código de seis dígitos. Vence en 10 minutos y sirve una sola vez.',
  });
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const set = (field: Field) => (value: string) =>
    setForm(f => ({
      ...f,
      [field]: field === 'code' ? value.replace(/\D/g, '').slice(0, 6) : value,
    }));

  async function submit() {
    setMessage(null);
    const found = collectErrors<Field>({
      code: codeError(form.code),
      password: passwordError(form.password),
      confirm: confirmError(form.password, form.confirm),
    });
    setErrors(found);
    if (Object.keys(found).length) return;
    setSubmitting(true);
    try {
      await resetPassword({
        email,
        code: form.code,
        newPassword: form.password,
      });
      setDone(true);
    } catch (error) {
      setMessage({ kind: 'error', text: codeMessage(error) });
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <FormScreen>
        <AppText variant="title">Contraseña actualizada</AppText>
        <AppText>
          Ya puedes entrar con tu contraseña nueva. Por seguridad cerramos las
          sesiones abiertas en otros dispositivos.
        </AppText>
        <AppButton
          label="Iniciar sesión"
          onPress={() => navigation.navigate('SignIn')}
        />
      </FormScreen>
    );
  }

  return (
    <FormScreen>
      <AppText variant="title">Crea una contraseña nueva</AppText>
      <AppText muted>Correo: {email}</AppText>
      <FormMessage message={message} />
      <TextField
        label="Código de recuperación"
        value={form.code}
        onChangeText={set('code')}
        error={errors.code}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={6}
      />
      <TextField
        label="Contraseña nueva"
        hint={`Mínimo ${PASSWORD_MIN} caracteres.`}
        value={form.password}
        onChangeText={set('password')}
        error={errors.password}
        maxLength={LIMITS.password}
        secureTextEntry
        autoComplete="password-new"
      />
      <TextField
        label="Repite la contraseña"
        value={form.confirm}
        onChangeText={set('confirm')}
        error={errors.confirm}
        maxLength={LIMITS.password}
        secureTextEntry
        autoComplete="password-new"
      />
      <AppButton
        label="Guardar contraseña"
        onPress={() => {
          submit();
        }}
        loading={submitting}
      />
      <ResendCode
        send={() => forgotPassword({ email })}
        onMessage={setMessage}
      />
      <LinkButton
        label="Volver a iniciar sesión"
        onPress={() => navigation.navigate('SignIn')}
      />
    </FormScreen>
  );
}
