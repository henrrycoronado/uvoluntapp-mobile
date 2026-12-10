import React, { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../app/navigation/types';
import { setPassword } from '../../../shared/api';
import { useSession } from '../../../shared/session/SessionProvider';
import { AppButton, AppText, FormScreen, TextField } from '../../../ui';
import { FormMessage, type Message } from '../FormMessage';
import { codeMessage } from '../messages';
import {
  LIMITS,
  PASSWORD_MIN,
  codeError,
  collectErrors,
  confirmError,
  passwordError,
} from '../validation';

type Props = NativeStackScreenProps<RootStackParamList, 'CreatePassword'>;
type Field = 'code' | 'password' | 'confirm';

/** Cuenta creada con Google que quiere entrar con contraseña: prueba su correo con un código. */
export function CreatePasswordScreen({ navigation, route }: Props) {
  const { email } = route.params;
  const { signIn } = useSession();
  const [form, setForm] = useState<Record<Field, string>>({
    code: '',
    password: '',
    confirm: '',
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [message, setMessage] = useState<Message>({
    kind: 'ok',
    text: 'Tu cuenta se creó con Google. Te enviamos un código por correo para que también puedas entrar con contraseña.',
  });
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
      const result = await setPassword({
        email,
        code: form.code,
        password: form.password,
      });
      if (result.tokens) {
        await signIn(result.tokens);
      } else {
        navigation.navigate('PendingReview');
      }
    } catch (error) {
      setMessage({ kind: 'error', text: codeMessage(error) });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FormScreen>
      <AppText variant="title">Crea tu contraseña</AppText>
      <AppText muted>Correo: {email}</AppText>
      <FormMessage message={message} />
      <TextField
        label="Código"
        value={form.code}
        onChangeText={set('code')}
        error={errors.code}
        keyboardType="number-pad"
        autoComplete="one-time-code"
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
      />
      <TextField
        label="Repite la contraseña"
        value={form.confirm}
        onChangeText={set('confirm')}
        error={errors.confirm}
        maxLength={LIMITS.password}
        secureTextEntry
      />
      <AppButton
        label="Crear contraseña"
        onPress={() => {
          submit();
        }}
        loading={submitting}
      />
    </FormScreen>
  );
}
