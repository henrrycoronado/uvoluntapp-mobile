import React, { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../app/navigation/types';
import {
  AppButton,
  BrandHeader,
  FormScreen,
  LinkButton,
  Notice,
  ScreenTitle,
  StepLabel,
  TextField,
} from '../../../ui';
import { FormMessage, type Message } from '../FormMessage';
import { useGoogleAuth } from '../useGoogleAuth';
import {
  LIMITS,
  collectErrors,
  phoneError,
  requiredError,
} from '../validation';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'CompleteGoogleProfile'
>;
type Field = 'firstName' | 'lastName' | 'phone';

/** Cuenta institucional nueva con Google: la API pide los datos de contacto antes de abrirla. */
export function CompleteGoogleProfileScreen({ navigation, route }: Props) {
  const { idToken, email } = route.params;
  const [form, setForm] = useState<Record<Field, string>>({
    firstName: route.params.firstName,
    lastName: route.params.lastName,
    phone: '',
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [message, setMessage] = useState<Message>(null);
  const google = useGoogleAuth(setMessage);
  const set = (field: Field) => (value: string) =>
    setForm(f => ({ ...f, [field]: value }));

  function submit() {
    const found = collectErrors<Field>({
      firstName: requiredError(form.firstName, 'tu nombre'),
      lastName: requiredError(form.lastName, 'tu apellido'),
      phone: phoneError(form.phone),
    });
    setErrors(found);
    if (Object.keys(found).length) return;
    google.complete({
      idToken,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      phone: form.phone.trim(),
    });
  }

  return (
    <FormScreen safeTop>
      <BrandHeader />
      <StepLabel label="Registro con Google" />
      <ScreenTitle
        title="Completa tu perfil"
        subtitle="Google confirmó tu identidad. Solo faltan algunos datos para finalizar el registro."
      />
      <FormMessage message={message} />
      <TextField
        inset
        label="Nombres"
        value={form.firstName}
        onChangeText={set('firstName')}
        error={errors.firstName}
        maxLength={LIMITS.personName}
      />
      <TextField
        inset
        label="Apellidos"
        value={form.lastName}
        onChangeText={set('lastName')}
        error={errors.lastName}
        maxLength={LIMITS.personName}
      />
      <TextField
        inset
        label="Correo verificado · no editable"
        value={email}
        editable={false}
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
      />
      <Notice message="Los nombres se pueden editar. El correo verificado no se modifica. El teléfono es obligatorio, debe tener un formato válido y ser único." />
      <AppButton
        label="Crear mi cuenta"
        onPress={submit}
        loading={google.busy}
      />
      <LinkButton
        arrow="back"
        label="Volver a iniciar sesión"
        onPress={() => navigation.navigate('SignIn')}
      />
    </FormScreen>
  );
}
