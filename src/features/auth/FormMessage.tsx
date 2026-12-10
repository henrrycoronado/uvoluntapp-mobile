import React from 'react';
import { Notice, StatusMessage } from '../../ui';

export type Message = { kind: 'ok' | 'error'; text: string } | null;

/** Muestra el aviso o el error de un formulario. */
export function FormMessage({ message }: { message: Message }) {
  if (!message) return null;
  return message.kind === 'error' ? (
    <StatusMessage kind="error" message={message.text} />
  ) : (
    <Notice message={message.text} />
  );
}
