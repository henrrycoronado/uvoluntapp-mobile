import React, { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../app/navigation/types';
import { forgotPassword, resetPassword } from '../../../shared/api';
import {
  AppButton,
  AppText,
  AuthFooter,
  BrandHeader,
  CodeBoxes,
  FormScreen,
  LinkButton,
  Notice,
  ScreenTitle,
  StepLabel,
  TextField,
  useTheme,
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
  const { colors } = useTheme();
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
  // Pasos 2 y 3 del Figma: primero el código y luego la contraseña nueva; la API los recibe juntos.
  const [step, setStep] = useState<'code' | 'password'>('code');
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
      setStep('code');
    } finally {
      setSubmitting(false);
    }
  }

  function next() {
    const found: Partial<Record<Field, string>> = {};
    const codeProblem = codeError(form.code);
    if (codeProblem) found.code = codeProblem;
    setErrors(found);
    if (Object.keys(found).length) return;
    setMessage(null);
    setStep('password');
  }

  if (done) {
    return (
      <FormScreen safeTop>
        <BrandHeader />
        <ScreenTitle
          title="Contraseña actualizada"
          subtitle="Ya puedes entrar con tu contraseña nueva. Por seguridad cerramos las sesiones abiertas en otros dispositivos."
        />
        <AppButton
          label="Iniciar sesión"
          onPress={() => navigation.navigate('SignIn')}
        />
      </FormScreen>
    );
  }

  if (step === 'code') {
    return (
      <FormScreen safeTop>
        <BrandHeader />
        <StepLabel label="Recuperar acceso · Paso 2 de 3" />
        <ScreenTitle
          title="Verifica tu identidad"
          subtitle={`Introduce el código enviado a ${email} para continuar con la recuperación.`}
        />
        <FormMessage message={message} />
        <CodeBoxes
          label="Código de recuperación"
          value={form.code}
          onChange={set('code')}
        />
        {errors.code ? (
          <AppText variant="caption" style={{ color: colors.error }}>
            {errors.code}
          </AppText>
        ) : (
          <AppText variant="caption" muted>
            El código es temporal y de un solo uso.
          </AppText>
        )}
        <Notice message="El código de recuperación se utiliza solo para restablecer la contraseña." />
        <AppButton label="Verificar y continuar" onPress={next} />
        <ResendCode
          send={() => forgotPassword({ email })}
          onMessage={setMessage}
        />
        <LinkButton
          arrow="back"
          label="Cambiar correo"
          onPress={() => navigation.navigate('ForgotPassword')}
        />
        <AuthFooter />
      </FormScreen>
    );
  }

  return (
    <FormScreen safeTop>
      <BrandHeader />
      <StepLabel label="Recuperar acceso · Paso 3 de 3" />
      <ScreenTitle
        title="Nueva contraseña"
        subtitle="Crea una nueva contraseña y confírmala."
      />
      <FormMessage message={message} />
      <TextField
        label="Contraseña nueva"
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
      <AppText variant="caption" muted>
        Las contraseñas deben coincidir y tener al menos {PASSWORD_MIN}{' '}
        caracteres.
      </AppText>
      <AppButton
        label="Actualizar contraseña"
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
