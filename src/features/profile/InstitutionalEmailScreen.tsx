import React, { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../app/navigation/types';
import {
  setInstitutionalEmail,
  verifyInstitutionalEmail,
} from '../../shared/api';
import {
  AppButton,
  AppText,
  CodeBoxes,
  FormScreen,
  ScreenTitle,
  TextField,
  useTheme,
} from '../../ui';
import { FormMessage, type Message } from '../auth/FormMessage';
import { codeMessage, commonMessage } from '../auth/messages';
import {
  LIMITS,
  codeError,
  emailError,
  isInstitutional,
} from '../auth/validation';

type Props = NativeStackScreenProps<RootStackParamList, 'InstitutionalEmail'>;

/** Verificación del correo institucional @ucb.edu.bo con código (HU-M1-13). */
export function InstitutionalEmailScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const [step, setStep] = useState<'request' | 'verify'>('request');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [message, setMessage] = useState<Message>(null);
  const [busy, setBusy] = useState(false);

  async function request() {
    setMessage(null);
    const found =
      emailError(email) ??
      (isInstitutional(email) ? undefined : 'Debe ser un correo @ucb.edu.bo.');
    setError(found);
    if (found) return;
    setBusy(true);
    try {
      await setInstitutionalEmail({ institutionalEmail: email.trim() });
      setStep('verify');
      setMessage({
        kind: 'ok',
        text: `Enviamos un código de seis dígitos a ${email.trim()}.`,
      });
    } catch (caught) {
      setMessage({ kind: 'error', text: commonMessage(caught) });
    } finally {
      setBusy(false);
    }
  }

  async function verify() {
    setMessage(null);
    const found = codeError(code);
    setError(found);
    if (found) return;
    setBusy(true);
    try {
      await verifyInstitutionalEmail({ code });
      navigation.goBack();
    } catch (caught) {
      setMessage({ kind: 'error', text: codeMessage(caught) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <FormScreen>
      <ScreenTitle
        title="Verificar correo institucional"
        subtitle="Confirma tu correo @ucb.edu.bo con un código. Con él podrás tener compromisos de horas sin una nueva aprobación."
      />
      <FormMessage message={message} />
      {step === 'request' ? (
        <>
          <TextField
            label="Correo institucional"
            placeholder="nombre@ucb.edu.bo"
            value={email}
            onChangeText={setEmail}
            error={error}
            maxLength={LIMITS.email}
            keyboardType="email-address"
            autoCapitalize="none"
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
          <CodeBoxes label="Código" value={code} onChange={setCode} />
          {error ? (
            <AppText variant="caption" style={{ color: colors.error }}>
              {error}
            </AppText>
          ) : (
            <AppText variant="caption" muted>
              Ingresa el código de 6 dígitos que enviamos al correo.
            </AppText>
          )}
          <AppButton
            label="Verificar"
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
