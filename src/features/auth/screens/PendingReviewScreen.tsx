import React from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../../app/navigation/types';
import { AppButton, AppText, Screen } from '../../../ui';

type Props = NativeStackScreenProps<RootStackParamList, 'PendingReview'>;

export function PendingReviewScreen({ navigation }: Props) {
  return (
    <Screen>
      <AppText variant="title">Solicitud en revisión</AppText>
      <AppText>
        Un administrador revisará tu solicitud. Te avisaremos por correo cuando
        tu cuenta esté activa.
      </AppText>
      <AppButton
        label="Volver al inicio de sesión"
        onPress={() => navigation.navigate('SignIn')}
      />
    </Screen>
  );
}
