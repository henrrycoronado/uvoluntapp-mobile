import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../app/navigation/types';
import { ApiError, register } from '../../../shared/api';
import {
  AppButton,
  AppText,
  AuthHero,
  BrandHeader,
  Divider,
  FormScreen,
  LinkButton,
  ScreenTitle,
  TextField,
} from '../../../ui';
import { FormMessage, type Message } from '../FormMessage';
import { useGoogleAuth } from '../useGoogleAuth';
import { commonMessage } from '../messages';
import {
  LIMITS,
  PASSWORD_MIN,
  collectErrors,
  confirmError,
  emailError,
  isInstitutional,
  passwordError,
  phoneError,
  requiredError,
} from '../validation';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;
type Field =
  | 'firstName'
  | 'lastName'
  | 'email'
  | 'phone'
  | 'password'
  | 'confirm';

/** Registro manual (HU-M1-01): el correo se confirma con un código OTP. */
export function RegisterScreen({ navigation }: Props) {
  const [form, setForm] = useState<Record<Field, string>>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirm: '',
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [message, setMessage] = useState<Message>(null);
  const google = useGoogleAuth(setMessage);
  const [submitting, setSubmitting] = useState(false);
  const set = (field: Field) => (value: string) =>
    setForm(f => ({ ...f, [field]: value }));

  async function submit() {
    setMessage(null);
    const found = collectErrors<Field>({
      firstName: requiredError(form.firstName, 'tu nombre'),
      lastName: requiredError(form.lastName, 'tu apellido'),
      email: emailError(form.email),
      phone: phoneError(form.phone),
      password: passwordError(form.password),
      confirm: confirmError(form.password, form.confirm),
    });
    setErrors(found);
    if (Object.keys(found).length) return;
    setSubmitting(true);
    try {
      await register({
        email: form.email.trim(),
        password: form.password,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
      });
      navigation.navigate('VerifyOtp', {
        email: form.email.trim(),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
      });
    } catch (error) {
      setMessage({
        kind: 'error',
        text:
          error instanceof ApiError && error.status === 409
            ? 'No pudimos crear la cuenta con ese correo. Si ya tienes una, inicia sesión o recupera tu contraseña.'
            : commonMessage(error),
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <FormScreen safeTop>
      <BrandHeader />
      <AuthHero
        kind="register"
        caption="Comienza a construir tu historia de servicio."
      />
      <ScreenTitle
        title="Crea tu cuenta"
        subtitle={
          isInstitutional(form.email) || !form.email
            ? 'Completa tus datos y confirma tu correo para registrarte.'
            : 'Con un correo externo, después de confirmar el código un administrador revisará tu solicitud.'
        }
      />
      <FormMessage message={message} />
      <TextField
        inset
        label="Nombres"
        value={form.firstName}
        onChangeText={set('firstName')}
        error={errors.firstName}
        maxLength={LIMITS.personName}
        autoComplete="given-name"
      />
      <TextField
        inset
        label="Apellidos"
        value={form.lastName}
        onChangeText={set('lastName')}
        error={errors.lastName}
        maxLength={LIMITS.personName}
        autoComplete="family-name"
      />
      <TextField
        inset
        label="Correo electrónico"
        placeholder="nombre@ucb.edu.bo"
        value={form.email}
        onChangeText={set('email')}
        error={errors.email}
        maxLength={LIMITS.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <TextField
        inset
        label="Teléfono"
        placeholder="+591 7XXXXXXX"
        value={form.phone}
        onChangeText={set('phone')}
        error={errors.phone}
        maxLength={LIMITS.phone}
        keyboardType="phone-pad"
        autoComplete="tel"
      />
      <TextField
        label="Contraseña"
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
        Tu contraseña debe tener al menos {PASSWORD_MIN} caracteres y coincidir
        con la confirmación.
      </AppText>
      <AppButton
        label="Crear cuenta"
        onPress={() => {
          submit();
        }}
        loading={submitting}
      />
      <AppText variant="caption" muted>
        Te enviaremos un código para verificar el correo al completar este
        formulario.
      </AppText>
      <Divider />
      <AppButton
        label="Registrarme con Google"
        variant="outline"
        onPress={google.start}
        loading={google.busy}
      />
      <View style={styles.inline}>
        <AppText muted>¿Ya tienes una cuenta?</AppText>
        <LinkButton
          label="Iniciar sesión"
          onPress={() => navigation.navigate('SignIn')}
        />
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  inline: { flexDirection: 'row', alignItems: 'center', gap: 24 },
});
