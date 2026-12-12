import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../app/navigation/types';
import { ApiError, login } from '../../../shared/api';
import { useSession } from '../../../shared/session/SessionProvider';
import {
  AppButton,
  AppText,
  AuthFooter,
  AuthHero,
  BrandHeader,
  Divider,
  FormScreen,
  ScreenTitle,
  LinkButton,
  TextField,
} from '../../../ui';
import { FormMessage, type Message } from '../FormMessage';
import { commonMessage, problemField } from '../messages';
import { useGoogleAuth } from '../useGoogleAuth';
import { LIMITS, collectErrors, emailError } from '../validation';

type Props = NativeStackScreenProps<RootStackParamList, 'SignIn'>;

export function SignInScreen({ navigation }: Props) {
  const { signIn } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );
  const [message, setMessage] = useState<Message>(null);
  const [submitting, setSubmitting] = useState(false);
  const google = useGoogleAuth(setMessage);

  async function submit() {
    setMessage(null);
    const found = collectErrors({
      email: emailError(email),
      password: password ? undefined : 'Escribe tu contraseña.',
    });
    setErrors(found);
    if (Object.keys(found).length) return;
    setSubmitting(true);
    try {
      await signIn(await login({ email: email.trim(), password }));
    } catch (error) {
      handleError(error);
    } finally {
      setSubmitting(false);
    }
  }

  function handleError(error: unknown) {
    if (!(error instanceof ApiError)) {
      setMessage({ kind: 'error', text: commonMessage(error) });
      return;
    }
    const type = error.problem?.type;
    if (
      error.status === 409 &&
      type === 'urn:uvoluntapp:password-setup-required'
    ) {
      navigation.navigate('CreatePassword', { email: email.trim() });
      return;
    }
    if (error.status === 401) {
      setMessage({ kind: 'error', text: 'Correo o contraseña incorrectos.' });
      return;
    }
    if (error.status === 422 && type === 'urn:uvoluntapp:inactive-account') {
      switch (problemField(error, 'accountStatus')) {
        case 'PENDING_APPROVAL':
          setMessage({
            kind: 'ok',
            text: 'Tu cuenta está en revisión. Te avisaremos por correo cuando un administrador la apruebe.',
          });
          return;
        case 'SUSPENDED':
          setMessage({
            kind: 'error',
            text: 'Tu cuenta está suspendida. Si crees que es un error, contacta a la Pastoral.',
          });
          return;
        case 'REJECTED':
          setMessage({
            kind: 'error',
            text: 'Tu solicitud fue rechazada. Puedes enviar una nueva solicitud desde el portal web.',
          });
          return;
        default:
          setMessage({
            kind: 'error',
            text: 'Tu cuenta todavía no está activa. Revisa tu correo para verificarla.',
          });
          return;
      }
    }
    setMessage({ kind: 'error', text: commonMessage(error) });
  }

  return (
    <FormScreen safeTop>
      <BrandHeader />
      <AuthHero kind="login" caption="Tu tiempo puede transformar vidas." />
      <ScreenTitle
        title="Bienvenido de nuevo"
        subtitle="Ingresa a tu cuenta para continuar participando."
      />
      <FormMessage message={message} />
      <TextField
        inset
        label="Correo electrónico"
        placeholder="nombre@ucb.edu.bo"
        value={email}
        onChangeText={setEmail}
        error={errors.email}
        maxLength={LIMITS.email}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="username"
      />
      <TextField
        label="Contraseña"
        value={password}
        onChangeText={setPassword}
        error={errors.password}
        maxLength={LIMITS.password}
        secureTextEntry
        autoComplete="password"
        textContentType="password"
      />
      <View style={styles.between}>
        <AppText variant="label" muted>
          Acceso seguro
        </AppText>
        <LinkButton
          label="¿Olvidaste tu contraseña?"
          onPress={() => navigation.navigate('ForgotPassword')}
        />
      </View>
      <AppButton
        label="Iniciar sesión"
        onPress={() => {
          submit();
        }}
        loading={submitting}
      />
      <Divider />
      <AppButton
        label="Continuar con Google"
        variant="outline"
        onPress={google.start}
        loading={google.busy}
      />
      <View style={styles.inline}>
        <AppText muted>¿Aún no tienes una cuenta?</AppText>
        <LinkButton
          label="Regístrate"
          onPress={() => navigation.navigate('Register')}
        />
      </View>
      <AuthFooter text="Acceso institucional protegido" />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  between: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 24 },
});
