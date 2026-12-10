import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { AppText, LinkButton } from '../../ui';
import { commonMessage } from './messages';

const WAIT_SECONDS = 60;

interface Props {
  send: () => Promise<unknown>;
  onMessage: (message: { kind: 'ok' | 'error'; text: string }) => void;
}

/** "Reenviar código" con espera entre envíos. */
export function ResendCode({ send, onMessage }: Props) {
  const [remaining, setRemaining] = useState(WAIT_SECONDS);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = setTimeout(() => setRemaining(r => r - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  async function resend() {
    setSending(true);
    try {
      await send();
      setRemaining(WAIT_SECONDS);
      onMessage({
        kind: 'ok',
        text: 'Te enviamos un código nuevo. El anterior ya no sirve.',
      });
    } catch (error) {
      onMessage({ kind: 'error', text: commonMessage(error) });
    } finally {
      setSending(false);
    }
  }

  if (remaining > 0) {
    return (
      <AppText
        variant="caption"
        muted
        accessibilityLiveRegion="polite"
        style={styles.center}
      >
        Puedes pedir otro código en {remaining} s
      </AppText>
    );
  }
  return (
    <LinkButton
      label={sending ? 'Enviando…' : 'Reenviar código'}
      onPress={() => {
        resend();
      }}
      disabled={sending}
    />
  );
}

const styles = StyleSheet.create({ center: { textAlign: 'center' } });
