import React, { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../app/navigation/types';
import { resendOtp, verifyOtp } from '../../../shared/api';
import { useSession } from '../../../shared/session/SessionProvider';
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
} from '../../../ui';
import { FormMessage, type Message } from '../FormMessage';
import { ResendCode } from '../ResendCode';
import { codeMessage } from '../messages';
import { codeError } from '../validation';

type Props = NativeStackScreenProps<RootStackParamList, 'VerifyOtp'>;

/** Confirmación del correo con el código OTP del registro (HU-M1-01). */
export function VerifyOtpScreen({ navigation, route }: Props) {
  const { email } = route.params;
  const { signIn } = useSession();
  const [code, setCode] = useState('');
  const [message, setMessage] = useState<Message>({
    kind: 'ok',
    text: 'Te enviamos un código de seis dígitos. Es de un solo uso y caduca en 10 minutos.',
  });
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    setMessage(null);
    if (codeError(code)) {
      setMessage({ kind: 'error', text: 'Escribe los 6 dígitos del código.' });
      return;
    }
    setSubmitting(true);
    try {
      const result = await verifyOtp({ email, code });
      if (result.tokens) {
        await signIn(result.tokens);
      } else if (result.requiresApprovalData) {
        navigation.navigate('CompleteRegistration', {
          email,
          firstName: route.params.firstName ?? '',
          lastName: route.params.lastName ?? '',
          phone: route.params.phone ?? '',
        });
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
      <StepLabel label="Registro · Paso 2 de 2" />
      <ScreenTitle
        title="Verifica tu correo"
        subtitle={`Te enviamos un código temporal a ${email}.`}
      />
      <FormMessage message={message} />
      <CodeBoxes
        label="Código de verificación"
        value={code}
        onChange={setCode}
      />
      <AppText variant="caption" muted>
        Revisa tu bandeja de entrada y correo no deseado.
      </AppText>
      <Notice message="El código solo se envía al crear una cuenta manualmente o al recuperar una contraseña. Nunca en el inicio de sesión normal." />
      <AppButton
        label="Verificar código"
        onPress={() => {
          submit();
        }}
        loading={submitting}
        disabled={code.length !== 6}
      />
      <ResendCode send={() => resendOtp({ email })} onMessage={setMessage} />
      <LinkButton
        arrow="back"
        label="Volver al registro"
        onPress={() => navigation.navigate('Register')}
      />
      <AuthFooter />
    </FormScreen>
  );
}
