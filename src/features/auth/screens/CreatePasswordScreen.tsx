import React, { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../app/navigation/types';
import { setPassword } from '../../../shared/api';
import { useSession } from '../../../shared/session/SessionProvider';
import {
  AppButton,
  AppText,
  AuthFooter,
  BrandHeader,
  CodeBoxes,
  FormScreen,
  LinkButton,
  ScreenTitle,
  StepLabel,
  TextField,
  useTheme,
} from '../../../ui';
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
  const { colors } = useTheme();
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
    <FormScreen safeTop>
      <BrandHeader />
      <StepLabel label="Cuenta con Google" />
      <ScreenTitle
        title="Crea tu contraseña"
        subtitle={`Tu cuenta se creó con Google y no tiene contraseña. Escribe el código que enviamos a ${email}.`}
      />
      <FormMessage message={message} />
      <CodeBoxes label="Código" value={form.code} onChange={set('code')} />
      {errors.code ? (
        <AppText variant="caption" style={{ color: colors.error }}>
          {errors.code}
        </AppText>
      ) : null}
      <TextField
        label="Contraseña nueva"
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
      <AppText variant="caption" muted>
        Las contraseñas deben coincidir y tener al menos {PASSWORD_MIN}{' '}
        caracteres.
      </AppText>
      <AppButton
        label="Crear contraseña"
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
